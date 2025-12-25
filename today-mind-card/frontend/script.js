// UPDATED: 포토카드 모달 UX 구현
const API_BASE_URL = "http://127.0.0.1:8000";

const cardSection = document.getElementById("card-section");
const nameInput = document.getElementById("nameInput");
const moodInput = document.getElementById("moodInput");
const requestBtn = document.getElementById("requestBtn");
const statusText = document.getElementById("statusText");

const storySection = document.getElementById("story-section");
const storyTitleEl = document.getElementById("story-title");
const storyBlockEl = document.getElementById("story-block");
const storyHowEl = document.getElementById("story-how");
const storyApplyEl = document.getElementById("story-apply");
const revealCardBtn = document.getElementById("reveal-card-btn");

const DEFAULT_STORY_TITLE =
  (storyTitleEl?.textContent?.trim() || "예수님도 이런 마음을 아셨어요");
const BOOK_ANIMATION_MS = 900;
const MODAL_TRANSITION_MS = 260;

const cardModalBackdrop = document.getElementById("cardModalBackdrop");
const cardModal = document.getElementById("cardModal");
const cardModalClose = document.getElementById("cardModalClose");
const bookOpeningEl = document.getElementById("bookOpening");
const modalCelebration = document.getElementById("modalCelebration");
const photocardWrapper = document.getElementById("photocardWrapper");
const photocardEl = document.getElementById("photocard");
const photocardFrontEl = document.getElementById("photocardFront");
const photocardBackEl = document.getElementById("photocardBack");
const flipCardBtn = document.getElementById("flipCardBtn");
const printPhotoCardBtn = document.getElementById("printPhotoCardBtn");
const shareCardBtn = document.getElementById("shareCardBtn");
const copyBlessingBtn = document.getElementById("copyBlessingBtn");
const songLinkBtn = document.getElementById("songLinkBtn");
const songAudioFrame = document.getElementById("songAudioFrame");
const delightIndicatorEl = document.getElementById("delightIndicator");
const talentBankEl = document.getElementById("talentBank");

// 게임 요소
const davidGif = document.getElementById("davidGif");
const goliathGif = document.getElementById("goliathGif");
const slingGameScene = document.getElementById("slingGameScene");
const powerSlider = document.getElementById("powerSlider");
const powerValue = document.getElementById("powerValue");
const throwStoneBtn = document.getElementById("throwStoneBtn");
const stoneAnimation = document.getElementById("stoneAnimation");
const slingAttemptsEl = document.getElementById("slingAttempts");
const goliathHpEl = document.getElementById("goliathHp");
const slingMessageEl = document.getElementById("slingMessage");
const bgModeButtons = document.querySelectorAll(".bg-mode-btn");

const memoryGrid = document.getElementById("memoryGrid");
const startMemoryBtn = document.getElementById("startMemoryBtn");
const resetMemoryBtn = document.getElementById("resetMemoryBtn");
const memoryTimerEl = document.getElementById("memoryTimer");
const memoryPairsEl = document.getElementById("memoryPairs");
const memoryMessageEl = document.getElementById("memoryMessage");

// UPDATED: 캐릭터 이미지 매핑
const characterImageMap = {
  다윗: "image/다윗 (지친 하루를 버틴 청년).png",
  요셉: "image/요셉 (꿈꾸는 계획형 청년).png",
  에스더: "image/에스더 (용기 내는 청년 리더).png",
  마리아: "image/마리아 (위로해 주는 어머니 같은 따뜻함).png",
  바울: "image/바울 (생각이 깊은 멘토형 어른).png",
  예수님: "image/예수님 (따뜻한 상담자 느낌).png",
  default: "image/예수님 (따뜻한 상담자 느낌).png",
};

let lastCardData = null;
let bookAnimationTimer = null;
let modalHideTimer = null;
let celebrationTimer = null;
let statusFlashTimer = null;
let songQrInstance = null;
let currentSongUrl = "";
let currentSongQuery = "";
let talentBank = 0;

// ────────────── 비즈니스 기능: 사용자 데이터 관리 ──────────────
let userData = {
  totalTalents: 0,
  totalCards: 0,
  consecutiveDays: 0,
  lastVisitDate: null,
  level: 1,
  badges: [],
  cardCollection: [],
  missions: {},
  userName: "게스트",
  goliathKills: 0,
  memoryCompletes: 0,
  purchasedItems: [], // 구매한 아이템 목록
  activeItems: {}, // 현재 활성화된 아이템들
  gameBoosts: {} // 게임 부스터 효과
};

// Tab Navigation variables (must be defined early)
let sideNav, bottomNav, pages, navItems;
let currentPage = "home";

// Game GIF paths
const DAVID_GIF_PATH = "game ani/david.gif.gif";
const GOLIATH_GIF_PATH = "game ani/goliath.gif.gif";

const memoryCardPairs = [
  { name: "노아", img: "GAMEIMAGE/노아.png" },
  { name: "다윗", img: "GAMEIMAGE/다윗.png" },
  { name: "마리아", img: "GAMEIMAGE/마리아.png" },
  { name: "모세", img: "GAMEIMAGE/모세.png" },
  { name: "세례요한", img: "GAMEIMAGE/세례요한.png" },
  { name: "솔로몬", img: "GAMEIMAGE/솔로몬.png" },
  { name: "아담", img: "GAMEIMAGE/아담.png" },
  { name: "아브라함", img: "GAMEIMAGE/아브라함.png" },
];

const MEMORY_TOTAL_PAIRS = memoryCardPairs.length;

const slingState = {
  attempts: 5,
  goliathHp: 100,
  isAnimating: false,
  gameEnded: false,
  backgroundMode: "grassland", // grassland, desert, dungeon
};

const memoryState = {
  deck: [],
  flipped: [],
  matched: new Set(),
  timerId: null,
  timeLeft: 60,
  running: false,
};

function setLoadingState(isLoading, moodText = "") {
  if (isLoading) {
    const preview =
      moodText.length > 18 ? moodText.slice(0, 18) + "..." : moodText;
    statusText.textContent = `AI가 당신의 “${preview}” 상황에 맞는 성경 이야기를 준비하고 있어요...`;
    statusText.classList.add("status-active");
    requestBtn.disabled = true;
    requestBtn.textContent = "카드 준비 중...";
  } else {
    statusText.textContent = "";
    statusText.classList.remove("status-active");
    requestBtn.disabled = false;
    requestBtn.textContent = "AI에게 카드 요청하기";
  }
}

function showStatusMessage(message, timeout = 2600) {
  if (!statusText || !message) return;
  clearTimeout(statusFlashTimer);
  statusText.textContent = message;
  statusFlashTimer = window.setTimeout(() => {
    if (!statusText.classList.contains("status-active")) {
      statusText.textContent = "";
    }
  }, timeout);
}

function hideStory() {
  storySection.classList.add("hidden");
}

function showStory() {
  storySection.classList.remove("hidden");
}

function hideCardSection() {
  cardSection.classList.add("hidden");
}

// 메인 요청 함수: 이름/상황을 서버로 보내서 카드 데이터 받기
async function handleRequest() {
  const name = nameInput.value.trim();
  const mood = moodInput.value.trim();

  if (!mood) {
    statusText.textContent = "지금 어떤 상황인지 한 줄만 적어 줄래요?";
    return;
  }

  hideStory();
  hideCardSection();
  setLoadingState(true, mood);

  try {
    console.log("Requesting card from API:", { name, mood });
    const resp = await fetch(`${API_BASE_URL}/api/card`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name || null,
        mood_text: mood,
      }),
    });

    if (!resp.ok) {
      const errorText = await resp.text();
      console.error("Server error:", resp.status, errorText);
      throw new Error(`서버 오류 (${resp.status}). 서버가 실행 중인지 확인해주세요.`);
    }

    const data = await resp.json();
    console.log("Card data received:", data);
    if (!data || Object.keys(data).length === 0) {
      throw new Error("서버에서 빈 데이터를 받았어요.");
    }
    lastCardData = data;

    // userData가 초기화되었는지 확인
    if (typeof userData !== 'undefined') {
      // 카드 컬렉션에 추가
      if (!userData.cardCollection) userData.cardCollection = [];
      if (!userData.cardCollection.find(c => c.date === new Date().toDateString())) {
        userData.cardCollection.unshift({
          date: new Date().toDateString(),
          character: data.bible_character || "예수님",
          verse: data.verse_reference || "",
          data: data
        });
        if (userData.cardCollection.length > 100) {
          userData.cardCollection = userData.cardCollection.slice(0, 100);
        }
        userData.totalCards = (userData.totalCards || 0) + 1;
        if (typeof saveUserData === 'function') {
          saveUserData();
        }
        if (typeof updateUserProfile === 'function') {
          updateUserProfile();
        }
        if (typeof checkBadgeUnlocks === 'function') {
          checkBadgeUnlocks();
        }
      }

      // 일일 미션 체크
      if (typeof completeMission === 'function') {
        completeMission("card");
      }
    }

    renderStory(data);
  } catch (err) {
    console.error("Error in handleRequest:", err);
    let errorMessage = "카드를 만드는 중에 문제가 생겼어요. 잠시 후 다시 시도해 줄래요?";
    
    if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
      errorMessage = "서버에 연결할 수 없어요. 서버가 실행 중인지 확인해주세요. (http://127.0.0.1:8000)";
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    statusText.textContent = errorMessage;
    statusText.style.color = "#ff6363";
    setTimeout(() => {
      statusText.style.color = "";
    }, 5000);
  } finally {
    setLoadingState(false);
  }
}

function renderStory(data) {
  if (storyTitleEl) {
    storyTitleEl.textContent = getStoryTitle(data);
  }
  storyBlockEl.textContent = data.story_block || "";
  storyHowEl.textContent = data.how_he_overcame || "";
  storyApplyEl.textContent = data.apply_to_user || "";
  updateDelightIndicator(data);

  showStory();
  storySection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getStoryTitle(data = {}) {
  const customTitle = typeof data.story_title === "string" ? data.story_title.trim() : "";
  if (customTitle) return customTitle;

  const character =
    typeof data.bible_character === "string" ? data.bible_character.trim() : "";
  if (character) {
    return `${character}도 이런 마음을 아셨어요`;
  }
  return DEFAULT_STORY_TITLE;
}

function openCardModal() {
  if (!lastCardData || !cardModal || !cardModalBackdrop) return;
  clearTimeout(modalHideTimer);

  cardModalBackdrop.classList.remove("hidden");
  cardModal.classList.remove("hidden");

  requestAnimationFrame(() => {
    cardModalBackdrop.classList.add("active");
    cardModal.classList.add("active");
  });

  document.body.classList.add("modal-open");
  playBookAnimation();
}

function closeCardModal() {
  if (!cardModal || !cardModalBackdrop) return;
  cardModalBackdrop.classList.remove("active");
  cardModal.classList.remove("active");
  document.body.classList.remove("modal-open");

  modalHideTimer = setTimeout(() => {
    cardModalBackdrop.classList.add("hidden");
    cardModal.classList.add("hidden");
    resetBookStage();
  }, MODAL_TRANSITION_MS);
}

function playBookAnimation() {
  if (!bookOpeningEl || !photocardWrapper) return;

  resetBookStage(true);

  bookOpeningEl.classList.remove("hidden");
  bookOpeningEl.classList.remove("playing");
  void bookOpeningEl.offsetWidth;
  bookOpeningEl.classList.add("playing");

  bookAnimationTimer = window.setTimeout(() => {
    bookOpeningEl.classList.add("hidden");
    bookOpeningEl.classList.remove("playing");
    renderPhotoCard(lastCardData);
    photocardWrapper.classList.remove("hidden");
    requestAnimationFrame(() => photocardWrapper.classList.add("visible"));
    triggerCelebration();
  }, BOOK_ANIMATION_MS);
}

function resetBookStage(keepBackdrop = false) {
  clearTimeout(bookAnimationTimer);
  bookAnimationTimer = null;
  clearTimeout(celebrationTimer);
  if (photocardEl) {
    photocardEl.classList.remove("is-flipped");
  }
  if (photocardWrapper) {
    photocardWrapper.classList.remove("visible");
    photocardWrapper.classList.add("hidden");
  }
  if (!keepBackdrop && bookOpeningEl) {
    bookOpeningEl.classList.remove("playing");
    bookOpeningEl.classList.remove("hidden");
  }
  if (modalCelebration) {
    modalCelebration.classList.add("hidden");
    modalCelebration.classList.remove("active");
  }
  stopSongPreview();
}

function renderPhotoCard(cardData) {
  if (!cardData || !photocardFrontEl || !photocardBackEl) return;

  const cardCaption = formatText(cardData.card_caption) || "오늘의 마음카드";
  const verseRef = formatText(cardData.verse_reference);
  const verseText = formatMultiline(cardData.verse_text_kor);
  const encouragement = formatText(cardData.encouragement);
  const receiver = formatText(cardData.name || "당신");
  const songTitleRaw = cardData.song_title || cardData.song_youtube_query || "오늘의 찬양";
  const songArtistRaw = cardData.song_artist || "당신을 위한 추천 곡";
  const songTitle = formatText(songTitleRaw);
  const songArtist = formatText(songArtistRaw);
  const { url: songUrl, query: songQuery } = resolveSongInfo(cardData);
  currentSongUrl = songUrl;
  currentSongQuery = songQuery;

  photocardFrontEl.innerHTML = `
    <div class="photo-caption">${cardCaption}</div>
    <div class="photo-verse-ref">${verseRef}</div>
    <div class="photo-verse-text">${verseText}</div>
    <div class="photo-encouragement">${encouragement}</div>
    <div class="photo-footer">${receiver}을/를 위한 마음카드</div>
  `;

  const characterRaw = typeof cardData.bible_character === "string" ? cardData.bible_character.trim() : "";
  const character = characterRaw || "예수님";
  const imageSrc = characterImageMap[character] || characterImageMap.default;
  const backCaption = `${character}에게서 떠오른 장면`;
  const safeCharacter = formatText(character);

  photocardBackEl.innerHTML = `
    <div class="photo-back-visual">
      <img 
        src="${imageSrc}" 
        alt="${safeCharacter} 일러스트" 
        onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'200\\'%3E%3Crect fill=\\'%23f0f0f0\\' width=\\'200\\' height=\\'200\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%23999\\' font-size=\\'14\\'%3E${safeCharacter}%3C/text%3E%3C/svg%3E'; this.style.objectFit='contain';"
        loading="lazy"
      />
      <div class="character-caption">${formatText(backCaption)}</div>
    </div>
    <div class="song-qr-block">
      <p class="song-label">오늘의 찬양</p>
      <p class="song-title">${songTitle}</p>
      <p class="song-artist">${songArtist}</p>
      <canvas id="songQrCanvas" width="160" height="160"></canvas>
      <p class="song-note">QR을 찍거나 버튼을 눌러 바로 듣기</p>
      </div>
    `;

  generateSongQRCode(songUrl);
  playSongPreview(songUrl, currentSongQuery);
}

function triggerCelebration() {
  if (!modalCelebration) return;
  modalCelebration.classList.remove("active");
  modalCelebration.classList.remove("hidden");
  void modalCelebration.offsetWidth;
  modalCelebration.classList.add("active");
  celebrationTimer = window.setTimeout(() => {
    modalCelebration.classList.add("hidden");
    modalCelebration.classList.remove("active");
  }, 1800);
}

function updateDelightIndicator(cardData = {}) {
  if (!delightIndicatorEl) return;
  const base = 72 + Math.floor(Math.random() * 18);
  const character =
    (typeof cardData.bible_character === "string" && cardData.bible_character.trim()) ||
    "예수님";
  delightIndicatorEl.textContent = `${character}의 위로지수 ${base}%`;
}

function updateTalentBankDisplay() {
  if (talentBankEl) {
    talentBankEl.textContent = talentBank.toString();
  }
}

function addTalent(amount, reason) {
  if (!amount) return;
  
  // 달란트 배수 부스터 적용
  const multiplier = (userData.gameBoosts && userData.gameBoosts.talentMultiplier) || 1;
  const finalAmount = Math.floor(amount * multiplier);
  
  talentBank += finalAmount;
  if (typeof userData !== 'undefined') {
    userData.totalTalents = talentBank;
    
    // 배수 부스터는 1회 사용 후 제거
    if (multiplier > 1 && userData.gameBoosts.talentMultiplier) {
      userData.gameBoosts.talentMultiplier = undefined;
      if (Object.keys(userData.gameBoosts).length === 0) {
        userData.gameBoosts = {};
      }
    }
    
    if (typeof saveUserData === 'function') {
      saveUserData();
    }
    if (typeof checkBadgeUnlocks === 'function') {
      checkBadgeUnlocks();
    }
  }
  updateTalentBankDisplay();
  if (reason) {
    const message = multiplier > 1 
      ? `${reason} · +${finalAmount} 달란트 (${multiplier}배 보너스!)`
      : `${reason} · +${finalAmount} 달란트`;
    showStatusMessage(message);
  }
}

function buildSharePayload(cardData) {
  const caption = cardData.card_caption || "오늘의 마음카드";
  const verseRef = cardData.verse_reference || "";
  const verse = cardData.verse_text_kor || "";
  const encouragement = cardData.encouragement || "";
  const text = `${caption}\n${verseRef}\n${verse}\n\n${encouragement}`;
  return {
    title: "오늘의 마음카드",
    text,
    url: window.location.href,
  };
}

function buildBlessingText(cardData) {
  const apply = cardData.apply_to_user || "";
  const prayer = cardData.prayer || "";
  return `${apply}\n\n기도문\n${prayer}`;
}

async function copyToClipboard(text) {
  if (!text) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const tempArea = document.createElement("textarea");
      tempArea.value = text;
      document.body.appendChild(tempArea);
      tempArea.select();
      document.execCommand("copy");
      document.body.removeChild(tempArea);
    }
    showStatusMessage("클립보드에 복사했어요.");
  } catch {
    showStatusMessage("복사에 실패했어요. 직접 드래그해 주세요.");
  }
}

function escapeHTML(value = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatText(value) {
  if (typeof value !== "string") return "";
  return escapeHTML(value.trim());
}

function formatMultiline(value) {
  if (typeof value !== "string") return "";
  return escapeHTML(value.trim()).replace(/\n/g, "<br />");
}

function resolveSongInfo(cardData = {}) {
  const rawUrl = typeof cardData.song_youtube_url === "string" ? cardData.song_youtube_url.trim() : "";
  const queryFromField = typeof cardData.song_youtube_query === "string" ? cardData.song_youtube_query.trim() : "";
  const metaQuery = buildSongMetaQuery(cardData);
  const searchQuery = queryFromField || metaQuery;
  const url = rawUrl || (searchQuery ? buildSongSearchUrl(searchQuery) : "");
  return { url, query: searchQuery };
}

function buildSongSearchUrl(query) {
  if (!query) return "";
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function buildSongMetaQuery(cardData = {}) {
  const title = typeof cardData.song_title === "string" ? cardData.song_title.trim() : "";
  const artist = typeof cardData.song_artist === "string" ? cardData.song_artist.trim() : "";
  const caption = typeof cardData.card_caption === "string" ? cardData.card_caption.trim() : "";
  const parts = [title, artist].filter(Boolean);
  if (parts.length) return parts.join(" ");
  if (caption) return caption;
  return "오늘의 찬양";
}
function generateSongQRCode(url) {
  const canvas = document.getElementById("songQrCanvas");
  if (!canvas || !url || typeof QRious === "undefined") return;
  if (!songQrInstance) {
    songQrInstance = new QRious({
      element: canvas,
      value: url,
      size: 160,
      level: "M",
    });
  } else {
    songQrInstance.element = canvas;
    songQrInstance.value = url;
  }
}

function playSongPreview(url, query) {
  if (!songAudioFrame) return;
  const embedUrl = buildEmbedUrl(url, query);
  if (embedUrl) {
    songAudioFrame.src = embedUrl;
    songAudioFrame.classList.remove("hidden");
    // Try to unmute after a short delay (user interaction might be needed)
  setTimeout(() => {
      if (songAudioFrame.contentWindow) {
        try {
          songAudioFrame.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
        } catch (e) {
          console.log('Could not unmute audio frame');
        }
      }
    }, 1000);
  } else {
    stopSongPreview();
  }
}

function stopSongPreview() {
  if (songAudioFrame) {
    songAudioFrame.src = "";
    songAudioFrame.classList.add("hidden");
  }
}

function buildEmbedUrl(url, query) {
  const id = extractYoutubeId(url || "");
  if (id) {
    return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&rel=0`;
  }
  if (query) {
    return `https://www.youtube.com/embed?listType=search&autoplay=1&mute=1&rel=0&list=${encodeURIComponent(
      query
    )}`;
  }
  return "";
}

function extractYoutubeId(url) {
  if (!url) return "";
  const match = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return match ? match[1] : "";
}

/* ────────────── Game 1: 다윗 돌팔매 (단순화된 슬라이더 기반) ────────────── */

function initDavidGame() {
  if (!powerSlider || !throwStoneBtn || !stoneAnimation) return;
  
  // 부스터 아이템 적용
  const baseAttempts = 5;
  const extraAttempts = (userData.gameBoosts && userData.gameBoosts.slingAttempts) || 0;
  slingState.attempts = baseAttempts + extraAttempts;
  slingState.goliathHp = 100;
  slingState.isAnimating = false;
  slingState.gameEnded = false;
  
  updateSlingHud("힘을 조절하고 돌을 던져보세요!");
  updateGameControls();
  updateBackgroundMode();
  
  // Power slider value display
  if (powerSlider && powerValue) {
    powerSlider.addEventListener("input", () => {
      powerValue.textContent = powerSlider.value;
    });
  }
  
  // Throw stone button
  if (throwStoneBtn) {
    throwStoneBtn.onclick = handleThrowStone;
  }
  
  // Background mode buttons
  if (bgModeButtons && bgModeButtons.length > 0) {
    bgModeButtons.forEach(btn => {
      btn.onclick = function() {
        const mode = this.dataset.mode;
        if (mode) {
          slingState.backgroundMode = mode;
          updateBackgroundMode();
        }
      };
    });
  }
}

function updateBackgroundMode() {
  if (!slingGameScene) return;
  
  // Remove all background classes
  slingGameScene.classList.remove("bg-grassland", "bg-desert", "bg-dungeon");
  
  // Add current background class
  slingGameScene.classList.add(`bg-${slingState.backgroundMode}`);
  
  // Update button active states
  if (bgModeButtons && bgModeButtons.length > 0) {
    bgModeButtons.forEach(btn => {
      if (btn.dataset.mode === slingState.backgroundMode) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }
}

function updateSlingHud(message) {
  if (slingAttemptsEl) slingAttemptsEl.textContent = slingState.attempts.toString();
  if (goliathHpEl) goliathHpEl.textContent = slingState.goliathHp.toString();
  if (slingMessageEl && typeof message === "string") {
    slingMessageEl.textContent = message;
  }
}

function updateGameControls() {
  if (!throwStoneBtn) return;
  const canThrow = !slingState.gameEnded && 
                   slingState.attempts > 0 && 
                   slingState.goliathHp > 0 && 
                   !slingState.isAnimating;
  throwStoneBtn.disabled = !canThrow;
  if (powerSlider) powerSlider.disabled = !canThrow;
}

function handleThrowStone() {
  if (slingState.isAnimating || slingState.gameEnded) return;
  if (slingState.attempts <= 0) {
    updateSlingHud("기회가 모두 소진되었어요.");
    return;
  }
  if (slingState.goliathHp <= 0) {
    updateSlingHud("이미 승리했어요!");
    return;
  }
  
  const power = Number(powerSlider.value);
  slingState.attempts -= 1;
  slingState.isAnimating = true;
  updateGameControls();
  
  // Check if hit (power between 60 and 75)
  const hit = power >= 60 && power <= 75;
  
  // Play animation
  if (stoneAnimation) {
    stoneAnimation.className = "stone-animation";
    stoneAnimation.classList.add(hit ? "throw-hit" : "throw-miss");
    
    // Reset animation after it completes
    setTimeout(() => {
      stoneAnimation.className = "stone-animation";
      slingState.isAnimating = false;
      updateGameControls();
      
      if (hit) {
        handleHit();
      } else {
        handleMiss();
      }
    }, 1000);
  } else {
    // Fallback if animation element doesn't exist
    slingState.isAnimating = false;
    updateGameControls();
    if (hit) {
      handleHit();
    } else {
      handleMiss();
    }
  }
}

function handleHit() {
  slingState.goliathHp = Math.max(0, slingState.goliathHp - 20);
  updateSlingHud(`명중! 골리앗에게 20% 피해를 줬어요.`);
  
  if (slingState.goliathHp <= 0) {
    slingState.gameEnded = true;
    addTalent(100, "골리앗을 쓰러뜨렸어요");
    updateSlingHud("🎉 승리! 골리앗을 쓰러뜨렸어요!");
    updateGameControls();
    
    // 일일 미션 체크
    if (typeof completeMission === 'function') {
      completeMission("goliath");
    }
    
    // 골리앗 처치 횟수 추적 (배지용)
    if (typeof userData !== 'undefined') {
      if (!userData.goliathKills) userData.goliathKills = 0;
      userData.goliathKills += 1;
      if (!userData.badges) userData.badges = [];
      if (userData.goliathKills >= 10 && !userData.badges.includes("goliath_slayer")) {
        userData.badges.push("goliath_slayer");
        showStatusMessage("배지 획득: 골리앗 킬러 🎯");
        if (typeof saveUserData === 'function') saveUserData();
        if (typeof updateUserProfile === 'function') updateUserProfile();
      }
    }
    
    // Reset game after delay
    setTimeout(() => {
      resetSlingGame();
    }, 3000);
  } else {
    checkGameEnd();
  }
}

function handleMiss() {
  updateSlingHud("아쉽게도 빗나갔어요.");
  checkGameEnd();
}

function checkGameEnd() {
  if (slingState.attempts === 0 && slingState.goliathHp > 0) {
    slingState.gameEnded = true;
    updateSlingHud("도전 실패. 다시 시도해 볼까요?");
    updateGameControls();
    
    // Reset game after delay
    setTimeout(() => {
      resetSlingGame();
    }, 3000);
  }
}

function resetSlingGame() {
  slingState.attempts = 5;
  slingState.goliathHp = 100;
  slingState.isAnimating = false;
  slingState.gameEnded = false;
  
  if (powerSlider) {
    powerSlider.value = 50;
    if (powerValue) powerValue.textContent = "50";
  }
  
  updateSlingHud("힘을 조절하고 돌을 던져보세요!");
  updateGameControls();
}

/* ────────────── Game 2: 카드 매칭 (이미지 기반) ────────────── */

function loadMemoryImages() {
  return Promise.all(
    memoryCardPairs.map(pair => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = pair.img;
        img.onload = () => { pair.cachedImg = img; resolve(); };
        img.onerror = () => resolve();
      });
    })
  );
}

function startMemoryGame() {
  resetMemoryGame(true);
  memoryState.deck = shuffle([...memoryCardPairs, ...memoryCardPairs]);
  memoryState.running = true;
  
  // 부스터 아이템 적용
  const baseTime = 60;
  const extraTime = (userData.gameBoosts && userData.gameBoosts.memoryTime) ? (userData.gameBoosts.memoryTime - 60) : 0;
  memoryState.timeLeft = baseTime + extraTime;
  
  loadMemoryImages().then(() => renderMemoryGrid());
  updateMemoryHud();
  memoryState.timerId = setInterval(() => {
    memoryState.timeLeft -= 1;
    updateMemoryHud();
    if (memoryState.timeLeft <= 0) {
      finishMemoryGame(false);
    }
  }, 1000);
}

function resetMemoryGame(keepMessage = false) {
  if (memoryState.timerId) {
    clearInterval(memoryState.timerId);
  }
  memoryState.timerId = null;
  memoryState.running = false;
  memoryState.timeLeft = 60;
  memoryState.flipped = [];
  memoryState.matched = new Set();
  if (!keepMessage && memoryMessageEl) {
    memoryMessageEl.textContent = "제한 시간 안에 모든 카드를 맞추면 달란트를 받을 수 있어요!";
  }
  renderMemoryGrid();
  updateMemoryHud();
}

function renderMemoryGrid() {
  if (!memoryGrid) return;
  memoryGrid.innerHTML = "";
  if (!memoryState.deck.length) {
    const placeholder = document.createElement("div");
    placeholder.className = "game-message subtle";
    placeholder.textContent = "게임 시작을 누르면 카드가 펼쳐져요.";
    memoryGrid.appendChild(placeholder);
    return;
  }
  memoryState.deck.forEach((cardData, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "memory-card";
    button.dataset.index = index.toString();
    const isFlipped = memoryState.flipped.includes(index) || memoryState.matched.has(index);
    if (memoryState.matched.has(index)) {
      button.classList.add("matched");
    } else if (isFlipped) {
      button.classList.add("revealed");
    }
    
    if (isFlipped) {
      if (cardData.cachedImg) {
        const img = document.createElement("img");
        img.src = cardData.img;
        img.alt = cardData.name;
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.borderRadius = "14px";
        img.loading = "lazy";
        img.onerror = function() {
          this.onerror = null;
          this.style.display = "none";
          const fallback = document.createElement("span");
          fallback.textContent = cardData.name;
          fallback.style.display = "flex";
          fallback.style.alignItems = "center";
          fallback.style.justifyContent = "center";
          fallback.style.width = "100%";
          fallback.style.height = "100%";
          fallback.style.fontSize = "14px";
          fallback.style.fontWeight = "600";
          fallback.style.color = "var(--text-main)";
          fallback.style.background = "linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%)";
          this.parentElement.appendChild(fallback);
        };
        button.appendChild(img);
      } else {
        button.innerHTML = `<span>${cardData.name}</span>`;
      }
    } else {
      button.innerHTML = `<span>?</span>`;
    }
    
    button.disabled = memoryState.matched.has(index) || (!memoryState.running && memoryState.deck.length);
    memoryGrid.appendChild(button);
  });
}

function handleMemoryClick(e) {
  const target = e.target.closest(".memory-card");
  if (!target || !memoryState.running) return;
  const index = Number(target.dataset.index);
  if (memoryState.flipped.includes(index) || memoryState.matched.has(index)) return;

  memoryState.flipped.push(index);
  renderMemoryGrid();

  if (memoryState.flipped.length === 2) {
    checkMemoryMatch();
  }
}

function checkMemoryMatch() {
  const [first, second] = memoryState.flipped;
  const match = memoryState.deck[first].name === memoryState.deck[second].name;

  setTimeout(() => {
    if (match) {
      memoryState.matched.add(first);
      memoryState.matched.add(second);
      updateMemoryHud("멋져요! 한 쌍을 찾았어요.");
      if (memoryState.matched.size === memoryState.deck.length) {
        finishMemoryGame(true);
      }
    }
    memoryState.flipped = [];
    renderMemoryGrid();
  }, 600);
}

function finishMemoryGame(success) {
  memoryState.running = false;
  if (memoryState.timerId) {
    clearInterval(memoryState.timerId);
    memoryState.timerId = null;
  }
  const pairsFound = memoryState.matched.size / 2;
  if (memoryPairsEl) memoryPairsEl.textContent = `${pairsFound}/${MEMORY_TOTAL_PAIRS}`;
  if (memoryMessageEl) {
    memoryMessageEl.textContent = success
      ? "성공! 집중력을 인정받아 달란트를 받았어요."
      : "시간 초과예요. 다시 도전해 볼까요?";
  }
  if (success) {
    addTalent(60, "기억 카드 게임 성공");
    if (typeof completeMission === 'function') {
      completeMission("memory");
    }
    
    // 카드 게임 완료 횟수 추적
    if (typeof userData !== 'undefined') {
      if (!userData.memoryCompletes) userData.memoryCompletes = 0;
      userData.memoryCompletes += 1;
      if (!userData.badges) userData.badges = [];
      if (userData.memoryCompletes >= 10 && !userData.badges.includes("memory_master")) {
        userData.badges.push("memory_master");
        showStatusMessage("배지 획득: 기억의 달인 🧠");
        if (typeof saveUserData === 'function') saveUserData();
        if (typeof updateUserProfile === 'function') updateUserProfile();
      }
    }
  }
}

function updateMemoryHud(message) {
  if (memoryTimerEl) memoryTimerEl.textContent = memoryState.timeLeft.toString();
  if (memoryPairsEl) memoryPairsEl.textContent = `${memoryState.matched.size / 2}/${MEMORY_TOTAL_PAIRS}`;
  if (memoryMessageEl && message) {
    memoryMessageEl.textContent = message;
  }
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* 이벤트 바인딩 */
if (requestBtn) {
  requestBtn.addEventListener("click", (e) => {
    e.preventDefault();
    handleRequest();
  });
} else {
  console.error("requestBtn not found");
}

if (revealCardBtn) {
  revealCardBtn.addEventListener("click", openCardModal);
}

if (cardModalClose) {
  cardModalClose.addEventListener("click", closeCardModal);
}

if (cardModalBackdrop) {
  cardModalBackdrop.addEventListener("click", closeCardModal);
}

if (flipCardBtn && photocardEl) {
  flipCardBtn.addEventListener("click", () => {
    photocardEl.classList.toggle("is-flipped");
  });
}

if (printPhotoCardBtn) {
  printPhotoCardBtn.addEventListener("click", () => window.print());
}

// David game will be initialized when sling page is shown via showPage()

if (startMemoryBtn) {
  startMemoryBtn.addEventListener("click", startMemoryGame);
}

if (resetMemoryBtn) {
  resetMemoryBtn.addEventListener("click", () => resetMemoryGame(false));
}

if (memoryGrid) {
  memoryGrid.addEventListener("click", handleMemoryClick);
  resetMemoryGame();
}

if (songLinkBtn) {
  songLinkBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // lastCardData에서 직접 정보 가져오기
    if (!lastCardData) {
      showStatusMessage("카드 정보를 찾을 수 없어요. 먼저 카드를 받아주세요.");
      return;
    }
    
    // 항상 YouTube 검색 페이지로 이동 (직접 URL은 영상이 삭제될 수 있어서 검색이 더 안전)
    let searchTerm = "";
    
    // 1순위: song_youtube_query 사용
    if (lastCardData.song_youtube_query && typeof lastCardData.song_youtube_query === "string") {
      searchTerm = lastCardData.song_youtube_query.trim();
    }
    
    // 2순위: song_title + song_artist 조합
    if (!searchTerm) {
      const title = lastCardData.song_title || "";
      const artist = lastCardData.song_artist || "";
      searchTerm = [title, artist].filter(Boolean).join(" ").trim();
    }
    
    // 3순위: card_caption 사용
    if (!searchTerm && lastCardData.card_caption) {
      searchTerm = lastCardData.card_caption.trim();
    }
    
    // 최후의 수단: 기본 검색어
    if (!searchTerm) {
      searchTerm = "오늘의 찬양";
    }
    
    // YouTube 검색 URL 생성
    const targetUrl = buildSongSearchUrl(searchTerm);
    
    if (!targetUrl) {
      showStatusMessage("찬양 검색 링크를 생성할 수 없어요.");
      return;
    }
    
    // 새 창에서 YouTube 검색 페이지 열기
    try {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Failed to open song link:", err);
      showStatusMessage("찬양 검색 페이지를 열 수 없어요. 잠시 후 다시 시도해주세요.");
    }
  });
}
if (shareCardBtn) {
  shareCardBtn.addEventListener("click", async () => {
  if (!lastCardData) return;
    const payload = buildSharePayload(lastCardData);
    if (navigator.share) {
      try {
        await navigator.share(payload);
        showStatusMessage("친구에게 마음카드를 전했어요.");
      } catch (err) {
        if (err?.name !== "AbortError") {
          showStatusMessage("공유에 실패했어요. 다시 시도해 주세요.");
        }
      }
    } else {
      copyToClipboard(payload.text);
    }
  });
}

if (copyBlessingBtn) {
  copyBlessingBtn.addEventListener("click", () => {
  if (!lastCardData) return;
    copyToClipboard(buildBlessingText(lastCardData));
  });
}

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    cardModal &&
    !cardModal.classList.contains("hidden")
  ) {
    closeCardModal();
  }
});

updateTalentBankDisplay();

// ────────────── 비즈니스 기능: 사용자 데이터 관리 함수들 ──────────────

// localStorage에서 사용자 데이터 로드
function loadUserData() {
  const saved = localStorage.getItem("userData");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      userData = { ...userData, ...parsed };
      // 새 필드 초기화 (기존 데이터 호환성)
      if (!userData.purchasedItems) userData.purchasedItems = [];
      if (!userData.activeItems) userData.activeItems = {};
      if (!userData.gameBoosts) userData.gameBoosts = {};
      // 오늘 날짜 확인
      const today = new Date().toDateString();
      const lastVisit = userData.lastVisitDate ? new Date(userData.lastVisitDate).toDateString() : null;
      
      if (lastVisit !== today) {
        // 새로운 날짜면 출석 체크
        if (lastVisit && new Date(today) - new Date(lastVisit) === 86400000) {
          // 연속 출석
          userData.consecutiveDays += 1;
        } else if (lastVisit) {
          // 연속 끊김
          userData.consecutiveDays = 1;
        } else {
          // 첫 방문
          userData.consecutiveDays = 1;
        }
        userData.lastVisitDate = new Date().toISOString();
        checkDailyAttendance();
      } else {
        // 이미 오늘 출석 체크함
        const attendanceBadge = document.getElementById("attendanceBadge");
        const attendanceText = document.getElementById("attendanceText");
        if (attendanceBadge && attendanceText) {
          attendanceBadge.classList.add("checked");
          attendanceText.textContent = `${userData.consecutiveDays}일 연속`;
        }
      }
      
      talentBank = userData.totalTalents || 0;
      updateTalentBankDisplay();
      updateUserProfile();
    } catch (e) {
      console.error("Failed to load user data:", e);
      userData.lastVisitDate = new Date().toISOString();
      userData.consecutiveDays = 1;
      checkDailyAttendance();
    }
  } else {
    // 첫 방문
    userData.lastVisitDate = new Date().toISOString();
    userData.consecutiveDays = 1;
    checkDailyAttendance();
  }
  saveUserData();
}

function saveUserData() {
  userData.totalTalents = talentBank;
  try {
    localStorage.setItem("userData", JSON.stringify(userData));
  } catch (e) {
    console.error("Failed to save user data:", e);
  }
}

function checkDailyAttendance() {
  const attendanceBadge = document.getElementById("attendanceBadge");
  const attendanceText = document.getElementById("attendanceText");
  
  if (attendanceBadge && attendanceText) {
    attendanceBadge.classList.add("checked");
    attendanceText.textContent = `${userData.consecutiveDays}일 연속`;
    
    // 출석 보상
    const reward = 20 + (userData.consecutiveDays * 5);
    addTalent(reward, `출석 체크! ${userData.consecutiveDays}일 연속`);
    
    // 배지 체크
    checkBadgeUnlocks();
  }
}

function updateUserProfile() {
  const userNameEl = document.getElementById("userName");
  const userLevelEl = document.getElementById("userLevel");
  const consecutiveDaysEl = document.getElementById("consecutiveDays");
  const totalCardsEl = document.getElementById("totalCards");
  const totalTalentsEl = document.getElementById("totalTalents");
  const totalBadgesEl = document.getElementById("totalBadges");
  const collectionCountEl = document.getElementById("collectionCount");
  
  if (userNameEl) userNameEl.textContent = userData.userName || "게스트";
  if (userLevelEl) userLevelEl.textContent = userData.level || 1;
  if (consecutiveDaysEl) consecutiveDaysEl.textContent = userData.consecutiveDays || 0;
  if (totalCardsEl) totalCardsEl.textContent = userData.totalCards || 0;
  if (totalTalentsEl) totalTalentsEl.textContent = userData.totalTalents || 0;
  if (totalBadgesEl) totalBadgesEl.textContent = (userData.badges || []).length;
  if (collectionCountEl) collectionCountEl.textContent = (userData.cardCollection || []).length;
  
  renderBadges();
}

function renderBadges() {
  const badgesGrid = document.getElementById("badgesGrid");
  if (!badgesGrid) return;
  
  const allBadges = [
    { id: "first_card", name: "첫 카드", icon: "🎴", desc: "첫 번째 카드 받기", unlocked: (userData.badges || []).includes("first_card") },
    { id: "week_streak", name: "일주일", icon: "🔥", desc: "7일 연속 출석", unlocked: (userData.badges || []).includes("week_streak") },
    { id: "month_streak", name: "한 달", icon: "⭐", desc: "30일 연속 출석", unlocked: (userData.badges || []).includes("month_streak") },
    { id: "goliath_slayer", name: "골리앗 킬러", icon: "🎯", desc: "골리앗 10회 처치", unlocked: (userData.badges || []).includes("goliath_slayer") },
    { id: "memory_master", name: "기억의 달인", icon: "🧠", desc: "카드 게임 10회 완료", unlocked: (userData.badges || []).includes("memory_master") },
    { id: "talent_rich", name: "달란트 부자", icon: "💎", desc: "총 1000 달란트 모으기", unlocked: (userData.badges || []).includes("talent_rich") },
  ];
  
  badgesGrid.innerHTML = allBadges.map(badge => `
    <div class="badge-item ${badge.unlocked ? 'unlocked' : 'locked'}">
      <div class="badge-icon">${badge.icon}</div>
      <div class="badge-name">${badge.name}</div>
      <div class="badge-desc">${badge.desc}</div>
      </div>
  `).join('');
}

function checkBadgeUnlocks() {
  if (!userData.badges) userData.badges = [];
  const newBadges = [];
  
  // 첫 카드 배지
  if (userData.totalCards >= 1 && !userData.badges.includes("first_card")) {
    newBadges.push({ id: "first_card", name: "첫 카드", icon: "🎴" });
    userData.badges.push("first_card");
  }
  
  // 연속 출석 배지
  if (userData.consecutiveDays >= 7 && !userData.badges.includes("week_streak")) {
    newBadges.push({ id: "week_streak", name: "일주일", icon: "🔥" });
    userData.badges.push("week_streak");
  }
  
  if (userData.consecutiveDays >= 30 && !userData.badges.includes("month_streak")) {
    newBadges.push({ id: "month_streak", name: "한 달", icon: "⭐" });
    userData.badges.push("month_streak");
  }
  
  // 달란트 배지
  if (userData.totalTalents >= 1000 && !userData.badges.includes("talent_rich")) {
    newBadges.push({ id: "talent_rich", name: "달란트 부자", icon: "💎" });
    userData.badges.push("talent_rich");
  }
  
  // 레벨 계산
  const newLevel = Math.floor((userData.totalTalents || 0) / 100) + 1;
  if (newLevel > (userData.level || 1)) {
    userData.level = newLevel;
    showStatusMessage(`레벨 업! 레벨 ${newLevel} 달성! 🎉`);
  }
  
  if (newBadges.length > 0) {
    newBadges.forEach(badge => {
      showStatusMessage(`배지 획득: ${badge.name} ${badge.icon}`);
    });
    saveUserData();
    updateUserProfile();
  }
}

function generateDailyMission() {
  if (typeof userData === 'undefined') return null;
  
  const missions = [
    { text: "카드를 받아보세요!", reward: 50, type: "card" },
    { text: "골리앗을 쓰러뜨려보세요!", reward: 100, type: "goliath" },
    { text: "카드 게임을 완료해보세요!", reward: 80, type: "memory" },
    { text: "마음 기록장에 글을 남겨보세요!", reward: 30, type: "journal" },
  ];
  
  const today = new Date().toDateString();
  if (!userData.missions) userData.missions = {};
  if (!userData.missions[today]) {
    const mission = missions[Math.floor(Math.random() * missions.length)];
    userData.missions[today] = mission;
    if (typeof saveUserData === 'function') {
      saveUserData();
    }
  }
  
  const mission = userData.missions[today];
  const missionTextEl = document.getElementById("dailyMissionText");
  if (missionTextEl && mission) {
    missionTextEl.textContent = mission.text;
  }
  
  return mission;
}

function completeMission(type) {
  if (typeof userData === 'undefined') return;
  
  const today = new Date().toDateString();
  if (!userData.missions) userData.missions = {};
  const mission = userData.missions[today];
  
  if (mission && mission.type === type && !mission.completed) {
    mission.completed = true;
    addTalent(mission.reward, "일일 미션 완료!");
    if (typeof saveUserData === 'function') {
      saveUserData();
    }
    
    const missionCard = document.getElementById("dailyMissionCard");
    if (missionCard) {
      missionCard.classList.add("completed");
    }
  }
}

// ────────────── 달란트 교환소 시스템 ──────────────

// 네이버페이 교환 옵션 (달란트 → 원화)
// 20일 연속 출석 시 약 2,000-2,400 달란트 획득 가능
// 따라서 2,000원 = 2,000 달란트 기준으로 설정
const naverPayExchangeOptions = [
  { id: "exchange_2000", amount: 2000, price: 2000, description: "2,000원 교환 (최소 20일 출석 필요)" },
  { id: "exchange_5000", amount: 5000, price: 4800, description: "5,000원 교환 (보너스 +200원)" },
  { id: "exchange_10000", amount: 10000, price: 9500, description: "10,000원 교환 (보너스 +500원)" },
  { id: "exchange_20000", amount: 20000, price: 18500, description: "20,000원 교환 (보너스 +1,500원)" },
  { id: "exchange_50000", amount: 50000, price: 45000, description: "50,000원 교환 (보너스 +5,000원)" },
];

const shopItems = {
  boosters: [
    {
      id: "sling_extra_attempts",
      name: "돌팔매 추가 기회",
      icon: "🎯",
      description: "돌팔매 게임 기회 +3회",
      price: 50,
      category: "게임 부스터",
      effect: { type: "sling_attempts", value: 3 }
    },
    {
      id: "memory_time_boost",
      name: "시간 부스터",
      icon: "⏰",
      description: "카드 게임 시간 +30초",
      price: 40,
      category: "게임 부스터",
      effect: { type: "memory_time", value: 30 }
    },
    {
      id: "sling_power_boost",
      name: "힘 조절 부스터",
      icon: "💪",
      description: "돌팔매 힘 조절 범위 확대",
      price: 60,
      category: "게임 부스터",
      effect: { type: "sling_power_range", value: 10 }
    },
    {
      id: "memory_hint",
      name: "힌트 카드",
      icon: "💡",
      description: "카드 게임에서 한 쌍 힌트",
      price: 30,
      category: "게임 부스터",
      effect: { type: "memory_hint", value: 1 }
    }
  ],
  custom: [
    {
      id: "bg_starry_night",
      name: "별밤 배경",
      icon: "🌃",
      description: "게임 배경: 별이 반짝이는 밤",
      price: 80,
      category: "커스터마이징",
      effect: { type: "background", value: "starry_night" }
    },
    {
      id: "bg_rainy_day",
      name: "비 오는 날 배경",
      icon: "🌧️",
      description: "게임 배경: 비가 내리는 날",
      price: 80,
      category: "커스터마이징",
      effect: { type: "background", value: "rainy_day" }
    },
    {
      id: "card_frame_gold",
      name: "골드 카드 프레임",
      icon: "🖼️",
      description: "포토카드에 황금 테두리",
      price: 120,
      category: "커스터마이징",
      effect: { type: "card_frame", value: "gold" }
    },
    {
      id: "avatar_crown",
      name: "왕관 아바타",
      icon: "👑",
      description: "프로필에 왕관 장식",
      price: 100,
      category: "커스터마이징",
      effect: { type: "avatar", value: "crown" }
    }
  ],
  special: [
    {
      id: "mission_reset",
      name: "미션 리셋",
      icon: "🔄",
      description: "오늘의 미션을 새로 받기",
      price: 70,
      category: "특별 기능",
      effect: { type: "mission_reset", value: 1 },
      consumable: true
    },
    {
      id: "card_regenerate",
      name: "카드 재생성",
      icon: "✨",
      description: "오늘 받은 카드를 다시 받기",
      price: 80,
      category: "특별 기능",
      effect: { type: "card_regenerate", value: 1 },
      consumable: true
    },
    {
      id: "talent_bonus",
      name: "달란트 보너스",
      icon: "💰",
      description: "다음 활동에서 달란트 2배",
      price: 60,
      category: "특별 기능",
      effect: { type: "talent_multiplier", value: 2 },
      consumable: true,
      duration: 1
    },
    {
      id: "premium_card",
      name: "프리미엄 카드 팩",
      icon: "📦",
      description: "특별한 카드 스타일 언락",
      price: 200,
      category: "특별 기능",
      effect: { type: "premium_style", value: true }
    }
  ]
};

function renderShopItems() {
  renderNaverPayExchange();
  
  const container = document.getElementById("shopItemsList");
  if (!container) return;
  
  // 모든 아이템을 하나의 리스트로 통합
  const allItems = [
    ...shopItems.boosters,
    ...shopItems.custom,
    ...shopItems.special
  ];
  
  container.innerHTML = allItems.map(item => {
    const isOwned = userData.purchasedItems && userData.purchasedItems.includes(item.id);
    const isConsumable = item.consumable === true;
    const isActive = userData.activeItems && userData.activeItems[item.id];
    const canUse = isOwned && (isConsumable || !isActive);
    
    // 카테고리별 아이콘 색상
    const categoryColors = {
      "게임 부스터": "#4caf50",
      "커스터마이징": "#ff9800",
      "특별 기능": "#9c27b0"
    };
    const iconBgColor = categoryColors[item.category] || "#757575";
    
    return `
      <div class="shop-list-item ${isOwned ? 'owned' : ''} ${isActive ? 'active' : ''}" data-item-id="${item.id}">
        <div class="shop-list-icon" style="background: ${iconBgColor};">
          ${item.icon}
      </div>
        <div class="shop-list-content">
          <div class="shop-list-name-row">
            <span class="shop-list-name">${item.name}</span>
            ${item.consumable ? '<span class="shop-badge consumable">소모품</span>' : ''}
            ${isActive ? '<span class="shop-badge active">적용중</span>' : ''}
          </div>
          <div class="shop-list-desc">${item.description}</div>
        </div>
        <div class="shop-list-right">
          <div class="shop-list-price">${item.price}<span class="price-unit">달란트</span></div>
          <div class="shop-list-arrow">›</div>
        </div>
      </div>
    `;
  }).join('');
  
  // 클릭 이벤트 (전체 아이템 클릭 가능)
  container.querySelectorAll('.shop-list-item').forEach(itemEl => {
    itemEl.addEventListener('click', (e) => {
      const itemId = itemEl.dataset.itemId;
      const item = allItems.find(i => i.id === itemId);
      if (item) {
        const isOwned = userData.purchasedItems && userData.purchasedItems.includes(item.id);
        if (isOwned) {
          useItem(item);
        } else {
          purchaseItem(item);
        }
      }
    });
  });
  
  renderPurchasedItems();
  updateShopBalance();
}

function renderPurchasedItems() {
  const container = document.getElementById("purchasedItems");
  if (!container) return;
  
  if (!userData.purchasedItems || userData.purchasedItems.length === 0) {
    container.innerHTML = '<p class="empty-message">아직 구매한 아이템이 없어요.</p>';
    return;
  }
  
  const allItems = [...shopItems.boosters, ...shopItems.custom, ...shopItems.special];
  const purchased = allItems.filter(item => userData.purchasedItems.includes(item.id));
  
  container.innerHTML = purchased.map(item => {
    const isActive = userData.activeItems && userData.activeItems[item.id];
    return `
      <div class="purchased-item ${isActive ? 'active' : ''}">
        <span class="purchased-icon">${item.icon}</span>
        <span class="purchased-name">${item.name}</span>
        ${item.consumable ? '<span class="consumable-badge">소모품</span>' : ''}
        ${isActive ? '<span class="active-badge">적용 중</span>' : ''}
      </div>
    `;
  }).join('');
}

function renderNaverPayExchange() {
  const container = document.getElementById("naverPayExchangeList");
  if (!container) return;
  
  container.innerHTML = naverPayExchangeOptions.map(option => {
    const canAfford = talentBank >= option.price;
    
    return `
      <div class="exchange-list-item ${canAfford ? '' : 'disabled'}" data-exchange-id="${option.id}">
        <div class="exchange-list-icon" style="background: #03c75a;">
          <span style="color: #fff; font-weight: 700; font-size: 14px;">N</span>
        </div>
        <div class="exchange-list-content">
          <div class="exchange-list-name-row">
            <span class="exchange-list-name">네이버페이</span>
          </div>
          <div class="exchange-list-desc">${option.description}</div>
        </div>
        <div class="exchange-list-right">
          <div class="exchange-list-price">
            <span class="exchange-amount">${option.amount.toLocaleString()}원</span>
            <span class="exchange-cost">${option.price} 달란트</span>
          </div>
          <div class="exchange-list-arrow">›</div>
        </div>
      </div>
    `;
  }).join('');
  
  // 교환 클릭 이벤트
  container.querySelectorAll('.exchange-list-item').forEach(itemEl => {
    if (!itemEl.classList.contains('disabled')) {
      itemEl.addEventListener('click', () => {
        const exchangeId = itemEl.dataset.exchangeId;
        const option = naverPayExchangeOptions.find(o => o.id === exchangeId);
        if (option) {
          exchangeToNaverPay(option);
        }
      });
    }
  });
}

function exchangeToNaverPay(option) {
  if (talentBank < option.price) {
    showStatusMessage(`달란트가 부족해요. ${option.price - talentBank} 달란트가 더 필요해요.`);
    return;
  }
  
  // 확인 다이얼로그
  const confirmMessage = `${option.amount.toLocaleString()}원을 네이버페이로 교환하시겠어요?\n${option.price} 달란트가 차감됩니다.`;
  
  if (confirm(confirmMessage)) {
    // 달란트 차감
    talentBank -= option.price;
    if (typeof userData !== 'undefined') {
      userData.totalTalents = talentBank;
      saveUserData();
    }
    
    updateTalentBankDisplay();
    updateShopBalance();
    renderShopItems();
    
    // 실제 네이버페이 연동 (여기서는 시뮬레이션)
    initiateNaverPayTransfer(option);
  }
}

function initiateNaverPayTransfer(option) {
  // 실제 네이버페이 API 연동을 위한 함수
  // TODO: 실제 네이버페이 API 연동 필요
  
  // 시뮬레이션: 네이버페이 연동 페이지로 이동하거나 API 호출
  showStatusMessage(`네이버페이 ${option.amount.toLocaleString()}원 교환 요청이 완료되었어요!`);
  
  // 실제 구현 시:
  // 1. 서버에 교환 요청 전송
  // 2. 네이버페이 API 호출
  // 3. 사용자 인증 및 승인
  // 4. 네이버페이 잔액에 충전
  
  // 예시: 서버 엔드포인트 호출
  /*
  fetch('/api/exchange/naverpay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: option.amount,
      talentCost: option.price,
      userId: userData.userId
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showStatusMessage(`네이버페이 ${option.amount.toLocaleString()}원이 충전되었어요!`);
    }
  })
  .catch(err => {
    console.error('Exchange error:', err);
    showStatusMessage('교환 중 오류가 발생했어요. 잠시 후 다시 시도해주세요.');
    // 실패 시 달란트 복구
    talentBank += option.price;
    userData.totalTalents = talentBank;
    saveUserData();
    updateTalentBankDisplay();
  });
  */
  
  // 또는 네이버페이 결제창 열기
  /*
  window.open(
    `https://pay.naver.com/payments/request?amount=${option.amount}`,
    'naverpay',
    'width=500,height=600'
  );
  */
}

function updateShopBalance() {
  const balanceEl = document.getElementById("shopBalance");
  if (balanceEl) {
    balanceEl.textContent = talentBank.toString();
  }
}

function purchaseItem(item) {
  if (talentBank < item.price) {
    showStatusMessage(`달란트가 부족해요. ${item.price - talentBank} 달란트가 더 필요해요.`);
    return;
  }
  
  if (userData.purchasedItems && userData.purchasedItems.includes(item.id)) {
    showStatusMessage("이미 구매한 아이템이에요.");
    return;
  }
  
  // 달란트 차감
  talentBank -= item.price;
  if (typeof userData !== 'undefined') {
    userData.totalTalents = talentBank;
    if (!userData.purchasedItems) userData.purchasedItems = [];
    userData.purchasedItems.push(item.id);
    saveUserData();
    updateTalentBankDisplay();
    updateShopBalance();
    renderShopItems();
    showStatusMessage(`${item.name} 구매 완료! ${item.price} 달란트 사용했어요.`);
    
    // 소모품이면 바로 사용
    if (item.consumable) {
      useItem(item);
    }
  }
}

function useItem(item) {
  if (!userData.purchasedItems || !userData.purchasedItems.includes(item.id)) {
    showStatusMessage("먼저 아이템을 구매해주세요.");
    return;
  }
  
  if (!userData.activeItems) userData.activeItems = {};
  
  // 소모품 처리
  if (item.consumable) {
    applyItemEffect(item);
    showStatusMessage(`${item.name} 사용 완료!`);
    saveUserData();
    renderShopItems();
    return;
  }
  
  // 영구 아이템 토글
  if (userData.activeItems[item.id]) {
    removeItemEffect(item);
    delete userData.activeItems[item.id];
    showStatusMessage(`${item.name} 적용 해제했어요.`);
  } else {
    applyItemEffect(item);
    userData.activeItems[item.id] = true;
    showStatusMessage(`${item.name} 적용했어요!`);
  }
  
  saveUserData();
  renderShopItems();
}

function applyItemEffect(item) {
  const effect = item.effect;
  
  switch (effect.type) {
    case "sling_attempts":
      if (!userData.gameBoosts) userData.gameBoosts = {};
      if (!userData.gameBoosts.slingAttempts) userData.gameBoosts.slingAttempts = 0;
      userData.gameBoosts.slingAttempts += effect.value;
      break;
    case "memory_time":
      if (!userData.gameBoosts) userData.gameBoosts = {};
      userData.gameBoosts.memoryTime = (userData.gameBoosts.memoryTime || 60) + effect.value;
      break;
    case "background":
      if (slingGameScene) {
        slingGameScene.classList.remove("bg-grassland", "bg-desert", "bg-dungeon", "bg-starry_night", "bg-rainy_day");
        slingGameScene.classList.add(`bg-${effect.value}`);
      }
      break;
    case "card_frame":
      if (photocardEl) {
        photocardEl.classList.add(`frame-${effect.value}`);
      }
      break;
    case "avatar":
      const avatarEl = document.getElementById("profileAvatar");
      if (avatarEl && effect.value === "crown") {
        avatarEl.textContent = "👑";
      }
      break;
    case "mission_reset":
      const today = new Date().toDateString();
      if (userData.missions) {
        delete userData.missions[today];
      }
      generateDailyMission();
      showStatusMessage("오늘의 미션이 새로 바뀌었어요!");
      break;
    case "card_regenerate":
      if (lastCardData) {
        showStatusMessage("카드를 다시 받을 수 있어요!");
      }
      break;
    case "talent_multiplier":
      if (!userData.gameBoosts) userData.gameBoosts = {};
      userData.gameBoosts.talentMultiplier = effect.value;
      break;
  }
}

function removeItemEffect(item) {
  const effect = item.effect;
  
  switch (effect.type) {
    case "background":
      if (slingGameScene) {
        slingGameScene.classList.remove(`bg-${effect.value}`);
        slingGameScene.classList.add("bg-grassland");
      }
      break;
    case "card_frame":
      if (photocardEl) {
        photocardEl.classList.remove(`frame-${effect.value}`);
      }
      break;
  }
}

// ────────────── Tab Navigation ──────────────
// Variables already defined at top of file

function showPage(pageId) {
  if (!pageId) return;
  
  // Always re-query to ensure we have fresh references
  pages = document.querySelectorAll(".page");
  navItems = document.querySelectorAll(".nav-item");
  
  if (!pages || pages.length === 0) {
    console.error("showPage: No pages found");
    return;
  }
  
  // Hide all pages first
  pages.forEach(page => {
    page.classList.add("hidden");
    page.classList.remove("active");
  });
  
  // Show selected page
  const targetPage = Array.from(pages).find(p => p && p.dataset.page === pageId);
  if (targetPage) {
    targetPage.classList.remove("hidden");
    targetPage.classList.add("active");
  } else {
    console.error("showPage: Page not found:", pageId);
    return;
  }
  
  // Update nav active state
  if (navItems && navItems.length > 0) {
    navItems.forEach(item => {
      if (item && item.dataset.target === pageId) {
        item.classList.add("active");
      } else if (item) {
        item.classList.remove("active");
      }
    });
  }
  
  currentPage = pageId;
  window.location.hash = pageId;
  
  // Reinitialize games when their pages are shown
  if (pageId === "sling") {
    setTimeout(() => initDavidGame(), 100);
  }
  
  // Update profile when profile page is shown
  if (pageId === "profile") {
    updateUserProfile();
  }
  
  // Update shop when shop page is shown
  if (pageId === "shop") {
    renderShopItems();
  }
}

function initNavigation() {
  sideNav = document.getElementById("sideNav");
  bottomNav = document.getElementById("bottomNav");
  pages = document.querySelectorAll(".page");
  navItems = document.querySelectorAll(".nav-item");
  
  if (!pages || pages.length === 0) {
    console.error("initNavigation: No pages found");
    return;
  }
  
  if (!navItems || navItems.length === 0) {
    console.error("initNavigation: No nav items found");
    return;
  }
  
  // Direct event listeners on each nav item (more reliable)
  navItems.forEach((item) => {
    // Remove any existing listeners by cloning
    const newItem = item.cloneNode(true);
    item.parentNode.replaceChild(newItem, item);
    
    // Add fresh event listener
    newItem.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      const target = this.dataset.target;
      if (target) {
        showPage(target);
      }
    };
    
    // Also add touch event for mobile
    newItem.ontouchstart = function(e) {
      e.preventDefault();
      e.stopPropagation();
      const target = this.dataset.target;
      if (target) {
        showPage(target);
      }
    };
  });
  // Re-query after replacing nodes
  navItems = document.querySelectorAll(".nav-item");
  
  // Handle hash changes (only add once)
  if (!window._hashChangeHandler) {
    window._hashChangeHandler = () => {
      const hash = window.location.hash.slice(1) || "home";
      if (hash !== currentPage) {
        showPage(hash);
      }
    };
    window.addEventListener("hashchange", window._hashChangeHandler);
  }
  
  // Initialize page from hash
  const initialHash = window.location.hash.slice(1) || "home";
  showPage(initialHash);
}

// Initialize navigation - try multiple times to ensure it works
function tryInitNavigation() {
  const sideNavEl = document.getElementById("sideNav");
  const pagesEl = document.querySelectorAll(".page");
  
  if (sideNavEl && pagesEl.length > 0) {
    initNavigation();
  } else {
    // Retry after a short delay
    setTimeout(tryInitNavigation, 50);
  }
}

// Initialize navigation when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", tryInitNavigation);
} else {
  // DOM already loaded, try immediately
  tryInitNavigation();
}

// ────────────── Journal ──────────────
const journalText = document.getElementById("journalText");
const saveJournalBtn = document.getElementById("saveJournalBtn");
const journalList = document.getElementById("journalList");
let journalEntries = JSON.parse(localStorage.getItem("journalEntries") || "[]");

function renderJournalList() {
  if (!journalList) return;
  if (journalEntries.length === 0) {
    journalList.innerHTML = '<p class="journal-empty">아직 기록이 없어요. 첫 번째 기록을 남겨보세요!</p>';
    return;
  }
  journalList.innerHTML = journalEntries.map((entry, idx) => `
    <div class="journal-item">
      <div class="journal-date">${entry.date}</div>
      <div class="journal-content">${escapeHTML(entry.text).replace(/\n/g, '<br>')}</div>
      <button class="journal-delete" data-index="${idx}">삭제</button>
    </div>
  `).join('');
  
  // Add delete handlers
  journalList.querySelectorAll(".journal-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      journalEntries.splice(idx, 1);
      localStorage.setItem("journalEntries", JSON.stringify(journalEntries));
      renderJournalList();
    });
  });
}

if (saveJournalBtn && journalText) {
  saveJournalBtn.addEventListener("click", () => {
    const text = journalText.value.trim();
    if (!text) {
      showStatusMessage("기록할 내용을 입력해주세요.");
      return;
    }
    const entry = {
      date: new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      text: text
    };
    journalEntries.unshift(entry);
    if (journalEntries.length > 50) journalEntries = journalEntries.slice(0, 50);
    localStorage.setItem("journalEntries", JSON.stringify(journalEntries));
    journalText.value = "";
    renderJournalList();
    showStatusMessage("기록이 저장되었어요.");
    completeMission("journal");
  });
}

// Sync talent bank across pages
function syncTalentBank() {
  if (talentBankEl) talentBankEl.textContent = talentBank.toString();
}

// Override addTalent to sync
const originalAddTalentFn = addTalent;
addTalent = function(amount, reason) {
  originalAddTalentFn(amount, reason);
  syncTalentBank();
};

renderJournalList();
syncTalentBank();

// ────────────── 초기화: 사용자 데이터 로드 및 일일 미션 ──────────────
// DOM이 완전히 로드된 후 실행
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    loadUserData();
    generateDailyMission();
    setupAttendanceBadge();
    // 교환소 초기화
    if (currentPage === "shop") {
      renderShopItems();
    }
  });
} else {
  loadUserData();
  generateDailyMission();
  setupAttendanceBadge();
  // 교환소 초기화
  if (currentPage === "shop") {
    renderShopItems();
  }
}

function setupAttendanceBadge() {
  const attendanceBadge = document.getElementById("attendanceBadge");
  if (attendanceBadge) {
    // 기존 이벤트 리스너 제거 후 새로 추가
    const newBadge = attendanceBadge.cloneNode(true);
    attendanceBadge.parentNode.replaceChild(newBadge, attendanceBadge);
    
    newBadge.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof showPage === 'function') {
        showPage("profile");
      } else {
        console.error("showPage function not found");
      }
    });
    newBadge.style.cursor = "pointer";
  } else {
    console.warn("attendanceBadge element not found");
  }
}