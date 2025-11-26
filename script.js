const START_KEY = "sakippo_diagnosis_started_at";
// 診断結果を保存しておくキー（1人1回きり判定用）
const RESULT_KEY = "sakippo_diagnosis_result_v1";

const questions = [
  {
    text: "Q1. 相手が緊張していたら？",
    a: "そんなの知らない。急いで済ませたい。",
    b: "「ゆっくりでいいよ」って落ち着かせてあげる。",
    correct: "B",
  },
  {
    text: "Q2. 相手がお気に入りの曲を共有してきた時",
    a: "「興味ない」",
    b: "「いい曲だね、他にもある？」と反応する",
    correct: "B",
  },
  {
    text: "Q3. 雰囲気作りは？",
    a: "ぶっちゃけ興味なし。明るくても雑でもOK。",
    b: "暗めの照明や静かな空気感を大事にしたい。",
    correct: "B",
  },
  {
    text: "Q4. 甘えられたら？",
    a: "正直めんどくさい。",
    b: "甘えられると嬉しい。",
    correct: "B",
  },
  {
    text: "Q5. 相手が不安そうにしてたら？",
    a: "「大丈夫でしょ」で片付ける。",
    b: "「どうしたの？」と気持ちを聞く。",
    correct: "B",
  },
  {
    text: "Q6. 夜の誘いをしたときに相手が「今日は疲れてるんだよね」と言われたら？",
    a: "「関係ないからやろう」と自分の都合を優先する。",
    b: "「そっかわかった。ゆっくり休んでね。」と相手の気持ちを尊重する。",
    correct: "B",
  },
  {
    text: "Q7. 好きな人が感情的になったとき",
    a: "否定から入る。",
    b: "まず受け止めてから話す。",
    correct: "B",
  },
  {
    text: "Q8. 相手を泣かせてしまったら？",
    a: "「面倒くさい」と距離を置く。",
    b: "「ごめんね」と寄り添う。",
    correct: "B",
  },
  {
    text: "Q9. 意見が合わなかったとき",
    a: "強引に意見を突き通す",
    b: "相手の意見をききながら話し合いをする",
    correct: "B",
  },
  {
    text: "Q10. 予定を立てるときに相手が迷っていたら",
    a: "イラついて急かす",
    b: "「一緒に決めよ？」と寄り添う",
    correct: "B",
  },
];

const startBtn = document.getElementById("startBtn");
const confirmModal = document.getElementById("confirmModal");
const limitModal = document.getElementById("limitModal");
const loadingModal = document.getElementById("loadingModal");
const confirmStartBtn = document.getElementById("confirmStartBtn");
const cancelStartBtn = document.getElementById("cancelStartBtn");
const limitOkBtn = document.getElementById("limitOkBtn");

const questionSection = document.getElementById("questionSection");
const resultSection = document.getElementById("resultSection");
const heroSection = document.getElementById("heroSection");
const questionText = document.getElementById("questionText");
const currentQuestionNumber = document.getElementById(
  "currentQuestionNumber"
);
const gaugeFill = document.getElementById("gaugeFill");
const answerABtn = document.getElementById("answerABtn");
const answerBBtn = document.getElementById("answerBBtn");
const answerHint = document.getElementById("answerHint");
const prevQuestionBtn = document.getElementById("prevQuestionBtn");

const compatibilityPercent = document.getElementById("compatibilityPercent");
const percentForMessage = document.getElementById("percentForMessage");
const resultMessage = document.getElementById("resultMessage");
const moreBtn = document.getElementById("moreBtn");
const resultImage = document.getElementById("resultImage");

let currentIndex = 0;
let answered = false;
let userAnswers = new Array(questions.length).fill(null);

function hasLimit() {
  // 診断結果が保存されている = すでに1度診断を完了している
  const stored = localStorage.getItem(RESULT_KEY);
  return !!stored;
}

function openConfirmModal() {
  confirmModal.classList.remove("hidden");
}

function closeConfirmModal() {
  confirmModal.classList.add("hidden");
}

function openLimitModal() {
  limitModal.classList.remove("hidden");
}

function closeLimitModal() {
  limitModal.classList.add("hidden");
}

function openLoadingModal() {
  loadingModal.classList.remove("hidden");
}

function closeLoadingModal() {
  loadingModal.classList.add("hidden");
}

function resetState() {
  currentIndex = 0;
  answered = false;
  userAnswers = new Array(questions.length).fill(null);
  resultSection.classList.add("hidden");
  questionSection.classList.remove("hidden");
  if (heroSection) {
    heroSection.classList.add("quiz-mode-hidden");
  }
  updateQuestion();
}

function updateGauge() {
  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const progress = (answeredCount / questions.length) * 100;
  gaugeFill.style.width = `${progress}%`;
}

function updateQuestion() {
  const q = questions[currentIndex];
  currentQuestionNumber.textContent = currentIndex + 1;
  questionText.textContent = q.text;
  answerABtn.textContent = q.a;
  answerBBtn.textContent = q.b;

  if (currentIndex === 0) {
    answerHint.textContent = "直感で、これかもと思う方を選んでね♡";
  } else if (currentIndex < questions.length - 1) {
    answerHint.textContent = "テンポよく答えていくほど、本音に近づいていきます。";
  } else {
    answerHint.textContent = "これが最後の質問。ドキドキしながら選んでみてください。";
  }

  // 1問目のときは戻るボタンを非表示
  if (prevQuestionBtn) {
    if (currentIndex === 0) {
      prevQuestionBtn.classList.add("hidden");
    } else {
      prevQuestionBtn.classList.remove("hidden");
    }
  }

  updateGauge();
}

function calcCompatibility() {
  let wrongCount = 0;
  userAnswers.forEach((ans, index) => {
    if (ans && ans !== questions[index].correct) {
      wrongCount += 1;
    }
  });
  if (wrongCount === 0) return 97;
  if (wrongCount <= 2) return 95;
  return 87;
}

function saveResult(percent) {
  const data = {
    percent,
    savedAt: Date.now(),
  };
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(data));
  } catch (e) {
    // localStorage が使えない場合は何もしない
  }
}

function loadSavedResult() {
  const raw = localStorage.getItem(RESULT_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data.percent !== "number") return null;
    return data;
  } catch (e) {
    return null;
  }
}

function getResultMessage(percent) {
  if (percent === 87) {
    return (
      "87％だったね！！！\n" +
      "ちょっと惜しいけど、ここまで高いのはなかなかすごい・・・\n\n" +
      "今回の内面の相性で、\n" +
      "あなたとさきっぽが内面から相性いいって分かったので\n" +
      "もっとさきっぽのこと知ってほしいし、\n" +
      "特別な距離で繋がりたい。\n\n" +
      "だから、３つ全部の診断を試してもっと\n" +
      "あなたのことを教えて欲しいな。\n\n" +
      "お約束の特典を用意しました💗\n" +
      "さきっぽの“裏企画の特典”を覗いてください。\n\n" +
      "鍵垢のDMに「内面の相性診断の特典希望」\n" +
      "って送ってください！！！！"
    );
  }
  if (percent === 97) {
    return (
      "97%（運命級・ほぼ理想の相手）\n\n" +
      "【運命レベルで相性バッチリ…！】\n" +
      "ここまで一致するの、正直びっくり…\n" +
      "価値観も温度感も、さきっぽが“こうされたら嬉しい”って部分を\n" +
      "自然に分かってくれる人ってなかなかいないのに…。\n\n" +
      "もし現実に出会ってたら、何気なく隣に座って\n" +
      "当たり前に仲良くなってた気がする…♡\n\n" +
      "距離を縮めたら、恋に落ちるまでたぶん時間かからないと思います♡"
    );
  }
  if (percent === 95) {
    return (
      "95%（ほぼ理想・恋愛圏内）\n\n" +
      "めちゃくちゃ相性いい。恋人候補ゾーン♡ 考え方も近いし、話も合いそうで、「この人なら素でいられるかも」って思える距離感。まだ全部が完璧に噛み合ってるわけじゃないけど、その“余白”が逆にワクワクする…♡ これから仲が深まるほど、もっと惹かれていくタイプの相性です♡"
    );
  }
  return "";
}

function renderResult(percent) {
  compatibilityPercent.textContent = `${percent}%`;
  percentForMessage.textContent = `${percent}%`;

  if (resultImage) {
    let src = "";
    let alt = "";
    if (percent === 97) {
      src = "IMG_9062.JPG";
      alt = "相性97％の診断結果イメージ";
    } else if (percent === 95) {
      src = "IMG_9063.JPG";
      alt = "相性95％の診断結果イメージ";
    } else {
      src = "IMG_9064.JPG";
      alt = "相性87％の診断結果イメージ";
    }
    resultImage.src = src;
    resultImage.alt = alt;
  }

  questionSection.classList.add("hidden");
  resultSection.classList.remove("hidden");
  if (heroSection) {
    heroSection.classList.add("quiz-mode-hidden");
  }
}

function showResult() {
  const percent = calcCompatibility();
  saveResult(percent);
  renderResult(percent);
}

function handleAnswer(answer) {
  if (answered) return;
  answered = true;

  userAnswers[currentIndex] = answer;

  const isLast = currentIndex === questions.length - 1;

  if (isLast) {
    updateGauge();
    openLoadingModal();
    setTimeout(() => {
      closeLoadingModal();
      showResult();
      answered = false;
    }, 3000);
  } else {
    currentIndex += 1;
    setTimeout(() => {
      answered = false;
      updateQuestion();
    }, 220);
  }
}

startBtn.addEventListener("click", () => {
  if (hasLimit()) {
    openLimitModal();
    return;
  }
  openConfirmModal();
});

confirmStartBtn.addEventListener("click", () => {
  closeConfirmModal();
  localStorage.setItem(START_KEY, String(Date.now()));
  resetState();
  window.scrollTo({
    top: questionSection.offsetTop - 16,
    behavior: "smooth",
  });
});

cancelStartBtn.addEventListener("click", () => {
  closeConfirmModal();
});

limitOkBtn.addEventListener("click", () => {
  closeLimitModal();
});

answerABtn.addEventListener("click", () => handleAnswer("A"));
answerBBtn.addEventListener("click", () => handleAnswer("B"));

moreBtn.addEventListener("click", () => {
  window.open(
    "https://note.com/preview/ncc32191accc4?prev_access_key=0a8e83b102b9bff578854342c9add516",
    "_blank"
  );
});

if (prevQuestionBtn) {
  prevQuestionBtn.addEventListener("click", () => {
    if (currentIndex === 0 || answered) return;
    currentIndex -= 1;
    updateQuestion();
  });
}

// ページを開いたときに、過去の診断結果があれば最初の結果画面をそのまま表示
const saved = loadSavedResult();
if (saved && typeof saved.percent === "number") {
  renderResult(saved.percent);
}


