// 프라이빗수학 앱 설정
// 비워 두면 '체험판'으로 돌아갑니다 (데이터가 이 기기 브라우저에만 저장됨).
// 수파베이스 프로젝트를 만든 뒤 아래 두 값을 넣으면 실제 버전이 됩니다.
window.PM_CONFIG = {
  supabaseUrl: 'https://efmcoytlmbzjwwjuaizv.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbWNveXRsbWJ6and3anVhaXp2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxODM1NzYsImV4cCI6MjExMzc1OTU3Nn0.XRjA0vTTQjpe8myHUDVxU6Ke5F4zkuiKG6tM9nzE_XY',  // 수파베이스 > Project Settings > API > anon public 키
  driveBridgeUrl: '',  // 구글 Apps Script 웹앱 주소 (사진만 올리면 1시간마다 Claude가 유사문제를 만들어 둠)
  aiSimilar: false      // Claude API 키를 연결한 뒤에만 true (앱 안에서 AI가 유사문제 만들기)
};
