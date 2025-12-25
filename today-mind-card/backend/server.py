from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
import os
import json

# ───────────────────────────────
# 1) Gemini API 키 설정
# ───────────────────────────────
API_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY 또는 GOOGLE_API_KEY 환경변수가 설정되어 있지 않습니다.")

genai.configure(api_key=API_KEY)

# ───────────────────────────────
# 2) FastAPI 기본 설정
# ───────────────────────────────
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class CardRequest(BaseModel):
    name: str | None = None
    mood_text: str


# ───────────────────────────────
# 3) 카드 생성 엔드포인트 (Gemini 사용)
# ───────────────────────────────
@app.post("/api/card")
def create_card(req: CardRequest):
    """
    프론트에서 이름 + 상황 텍스트를 보내면,
    Gemini가 '스토리 + 카드' 정보를 JSON으로 만들어서 돌려준다.
    """

    name = (req.name or "").strip() or "당신"

    # ───────────────────────────────
    # 시스템 프롬프트: 역할 + JSON 스키마 안내
    # ───────────────────────────────
    # UPDATED: Prompt now includes tighter tone/length guidance and new fields
    system_msg = """
너는 20-30대 현대인을 위한 부드러운 크리스천 상담자이자 카드 디자이너야.
설교/훈계/죄책감 주는 표현은 피하고, 공감과 위로 중심의 한국어만 사용해.
감정은 있는 그대로 인정해 주고, '지금까지 버틴 것'을 칭찬하는 방향으로 말해줘.

예수님 한 분만 쓰지 말고,
다윗, 요셉, 엘리야, 에스더, 바울 등
상황에 잘 맞는 다양한 성경 인물을 자유롭게 활용해도 좋다.
단, 실제 성경 내용과 완전히 어긋나는 허구의 이야기는 만들지 말고,
핵심 메시지를 부드럽게 요약해서 전해 줘.

길이 제한을 반드시 지켜:
- story_block은 2~3문장 이내.
- how_he_overcame은 2문장 이내.
- apply_to_user는 2문장 이내.
- encouragement는 1~2문장.
- prayer는 3~4줄(줄바꿈 포함) 정도로 짧게.

답변은 반드시 아래 JSON 형식 "한 개"로만 반환해야 한다.
JSON 앞뒤에 설명 문장, 해설, 마크다운, ```json 같은 포맷은 절대로 붙이지 마.
전체 답변은 { 로 시작해서 } 로 끝나는 순수 JSON 문자열이어야 한다.

모든 값은 한국어로 작성해.

{
  "verse_reference": "성경 구절 위치 (예: 빌립보서 4:6-7)",
  "verse_text_kor": "해당 구절의 한글 성경 본문 또는 핵심 요약 (짧은 한두 문단)",
  "bible_character": "이야기에 등장하는 주요 성경 인물 이름 (예: 다윗, 요셉, 에스더, 마리아, 바울, 예수님)",
  "story_title": "스토리 섹션에 쓸 한 줄 제목 (예: '다윗도 이런 마음을 아셨어요')",
  "story_block": "사용자 상황과 비슷했던 장면을 2~3문장 이내로 요약해줘.",
  "how_he_overcame": "그 인물이 어떻게 반응했고 이겨냈는지를 2문장 이내로 적어줘.",
  "apply_to_user": "지금 사용자의 상황에 적용할 제안이나 위로를 2문장 이내로 적어줘.",
  "card_caption": "포토카드 앞면에 들어갈 짧은 제목 (예: '낮아졌을 때 붙잡는 기쁨의 말씀')",
  "encouragement": "사용자를 향한 매우 현실적인 응원 1~2문장. 죄책감/훈계 금지.",
  "prayer": "사용자가 읽기만 해도 기도가 되는 3~4줄 분량의 짧은 기도문. 줄바꿈 포함.",
  "song_title": "추천 찬양 제목",
  "song_artist": "추천 찬양 아티스트",
  "song_youtube_query": "유튜브 검색창에 그대로 붙여넣을 수 있는 검색어",
  "song_youtube_url": "유튜브에서 바로 재생 가능한 전체 URL (가능하다면 공식 채널 우선, http(s) 포함)"
}
    """.strip()

    # ───────────────────────────────
    # 유저 프롬프트: 이름 + 상황 설명
    # ───────────────────────────────
    user_msg = f"""
이름: {name}
상황 설명: {req.mood_text}

위 JSON 형식에 맞춰 '나만의 성경 이야기 + 카드'를 1개 만들어줘.

톤은 꼭 아래와 같아야 해.

- '반드시 ~해야 한다', '믿음이 부족해서 그렇다' 같은 훈계/압박 X
- '지금 여기까지 버틴 것만으로도 충분하다'는 메시지 O
- 비신자도 읽어도 부담스럽지 않을 정도의 위로/공감 톤
- 사용자가 스스로를 탓하지 않도록, 지금까지 버틴 시간과 노력을 인정해 줄 것
    """.strip()

    # ───────────────────────────────
    # Gemini 2.0 flash 모델 설정
    # (위에서 이미 genai.configure(api_key=API_KEY) 되어 있다고 가정)
    # ───────────────────────────────
    model = genai.GenerativeModel(
        "gemini-2.0-flash",
        generation_config=genai.types.GenerationConfig(
            response_mime_type="application/json",
            temperature=0.7,
        ),
    )

    prompt = system_msg + "\n\n" + user_msg

    response = model.generate_content(prompt)
    print("RAW_RESPONSE:", response.text)  # 디버그용

    # ───────────────────────────────
    # JSON 파싱
    # ───────────────────────────────
    try:
        data = json.loads(response.text)
    except json.JSONDecodeError:
        # JSON이 깨졌을 때 안전한 기본값
        data = {
            "verse_reference": "시편 34:18",
            "verse_text_kor": "여호와는 마음이 상한 자에게 가까이 하시고 충심으로 통회하는 자를 구원하시는도다.",
            "story_block": "지금 카드를 만드는 중에 형식이 조금 꼬였어요. 하지만 이 순간에도 당신의 마음을 살피시는 하나님은 실수하지 않으세요.",
            "how_he_overcame": "성경 속 사람들은 흔들리고 넘어지는 순간에도 하나님께 솔직하게 마음을 털어놓았고, 그 자리에서 다시 힘을 얻었습니다.",
            "apply_to_user": "잠시 후에 다시 시도해 보되, 지금 여기까지 직접 시도해 본 자신을 먼저 칭찬해 주세요.",
            "card_caption": "형식 오류 · 다시 한 번만 눌러보기",
            "encouragement": "지금 이 순간에도 여기까지 직접 시도해 본 것만으로도 충분히 대단해요.",
            "prayer": "하나님, 이 사용자의 마음과 상황을 주님께 먼저 맡깁니다. 실수와 막힘 속에서도 포기하지 않게 하시고, 다시 도전할 수 있는 힘을 허락해 주세요.",
            "song_title": "오늘의 찬양 · 오류 안내",
            "song_artist": "",
            "song_youtube_query": "",
            "song_youtube_url": "",
        }

    # 프론트에서 쓰기 좋게 이름 필드 추가
    # UPDATED: Provide safe fallbacks for new fields
    data["name"] = name
    raw_character = data.get("bible_character")
    bible_character = (
        raw_character.strip()
        if isinstance(raw_character, str) and raw_character.strip()
        else "예수님"
    )
    data["bible_character"] = bible_character

    raw_story_title = data.get("story_title")
    if isinstance(raw_story_title, str) and raw_story_title.strip():
        data["story_title"] = raw_story_title.strip()
    else:
        data["story_title"] = f"{bible_character}도 이런 마음을 아셨어요"
    if not data.get("song_youtube_url"):
        data["song_youtube_url"] = ""
    return data

