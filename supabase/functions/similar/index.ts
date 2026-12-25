// 프라이빗수학 — 틀린 문제 사진으로 유사문제 만들기 (수파베이스 Edge Function)
// 필요한 비밀값: ANTHROPIC_API_KEY (수파베이스 > Edge Functions > Secrets 에 넣기)
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["problems"],
  properties: {
    problems: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["source_label", "text", "choices", "answer", "explanation", "unit"],
        properties: {
          source_label: { type: "string" },
          text: { type: "string" },
          choices: { type: "array", items: { type: "string" } },
          answer: { type: "string" },
          explanation: { type: "string" },
          unit: { type: "string" },
        },
      },
    },
  },
};

const client = new Anthropic(); // ANTHROPIC_API_KEY 를 자동으로 읽습니다

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // 선생님 계정으로 로그인한 경우에만 만듭니다 (학생·외부인이 비용을 쓰지 못하게)
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: "선생님 로그인이 필요합니다" }, 401);

    const b = await req.json();
    const count = Math.max(1, Math.min(5, Number(b.count) || 2));
    const hard = b.difficulty === "hard";
    const content: Anthropic.Beta.BetaContentBlockParam[] = [];
    if (typeof b.imageData === "string" && b.imageData.startsWith("data:image/")) {
      const [head, data] = b.imageData.split(",");
      const media = head.slice(5, head.indexOf(";")) as "image/jpeg" | "image/png" | "image/webp";
      content.push({ type: "image", source: { type: "base64", media_type: media, data } });
    }
    content.push({
      type: "text",
      text: [
        "중학교 수학 과외 선생님이 학생이 틀린 문제를 보냈습니다.",
        b.imageData ? "사진은 시중 문제집의 한 쪽입니다." : "",
        `교재: ${b.book || "모름"}, 쪽: ${b.page || "모름"}, 단원: ${b.unit || "사진에서 판단"}`,
        `선생님이 표시한 문제: ${b.labels || "사진에 표시된 문제"}`,
        b.originalText ? `선생님이 옮겨 적은 원래 문제: ${b.originalText}` : "",
        `표시한 문제마다 같은 개념을 묻는 유사문제를 ${count}개씩 만들어 주세요.`,
        hard ? "난이도는 원래 문제보다 한 단계 높게 해 주세요." : "난이도는 원래 문제와 같게 해 주세요.",
        "숫자·기호·이름을 바꾸고, 원래 문제를 그대로 베끼지 마세요. 그림이 꼭 필요한 문제는 그림 없이도 풀 수 있게 조건을 글로 모두 적어 주세요.",
        "객관식이면 choices에 ①~⑤ 보기 5개를 넣고 answer는 정답 번호 숫자('1'~'5')만, 주관식이면 choices는 빈 배열, answer는 단위 없는 답만 적으세요.",
        "explanation은 학생이 읽을 짧은 풀이 1~3문장, source_label에는 어느 표시 문제의 유사문제인지 적으세요. 모든 글은 한국어로.",
        "정답이 하나로 정해지는지 직접 풀어서 확인한 뒤 내보내세요.",
      ].filter(Boolean).join("\n"),
    });

    const res = await client.beta.messages.create({
      model: "claude-opus-5-6",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      messages: [{ role: "user", content }],
    } as Anthropic.Beta.MessageCreateParamsNonStreaming);

    if (res.stop_reason === "refusal") return json({ error: "이 사진으로는 문제를 만들지 못했습니다. 다른 사진으로 해 주세요." }, 422);
    if (res.stop_reason === "schema_enforcement_failed" || res.stop_reason === "max_tokens") return json({ error: "다시 한 번 눌러 주세요." }, 502);
    const text = res.content.filter((c) => c.type === "text").map((c) => (c as { text: string }).text).join("");
    let parsed: { problems: Array<Record<string, unknown>> };
    try { parsed = JSON.parse(text); } catch { return json({ error: "다시 한 번 눌러 주세요." }, 502); }
    const problems = parsed.problems.map((p) => ({
      text: String(p.text),
      choices: Array.isArray(p.choices) && p.choices.length ? p.choices.map(String) : null,
      answer: String(p.answer),
      explanation: String(p.explanation),
      unit: String(p.unit || b.unit || ""),
      label: String(p.source_label || "") + " 유사",
      difficulty: hard ? "hard" : "same",
    }));
    return json({ problems, usage: res.usage });
  } catch (e) {
    if (e instanceof Anthropic.APIError) return json({ error: `AI 연결 오류 (${e.status})` }, 502);
    return json({ error: String(e instanceof Error ? e.message : e) }, 500);
  }
});
