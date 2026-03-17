import { useState, useEffect, useRef } from "react";
import "./OnboardingApp.css";

/** Figma 选中的 loading 图形（需 Figma Desktop 打开时可见） */
const LOADING_GRAPHIC_SRC =
  "http://localhost:3845/assets/0a99ad22db7e57d89dbab57f3241300615810709.svg";

/** 主页 Figma 资源（需 Figma Desktop 打开时可见） */
const HOME_ASSETS = {
  avatar: "http://localhost:3845/assets/0206bf9aad1ab07e46efbe71a5adc56d6fa89403.svg",
  therapist: "http://localhost:3845/assets/f70e29a41764a5a96757c95f892173655c9635ca.png",
  arrow: "http://localhost:3845/assets/575c016b492922251f1102116b9e3f26c39e9f15.svg",
  calendar: "http://localhost:3845/assets/9ec1c5d4222e6c99d75bb3dac2d100411f32ce14.svg",
  bell: "http://localhost:3845/assets/0a9fca27ee4a0970e22b72fa12f81a955e78bf42.svg",
  navPerson: "http://localhost:3845/assets/f71d9269e4095f2ad445f7f73b54ed8bab0dc1ff.svg",
  navOH: "http://localhost:3845/assets/4053d2b467c96914b6620c4a8b92e322c3e148db.svg",
};

/** 心灵雷达主题页（查看选择心灵雷达主题）Figma 资源 */
const RADAR_THEME_ASSETS = {
  backArrow: "http://localhost:3845/assets/2287ffb5b8db40b1ffe3cde897d8438cbc1b704f.svg",
  cardImage: "http://localhost:3845/assets/52d0e0b4278737cb5aef08bc6dae90b36875f6a4.png",
  arrow: "http://localhost:3845/assets/575c016b492922251f1102116b9e3f26c39e9f15.svg",
};

/** 进入牌阵简介页（身·心·灵 去了解进入）Figma 资源 */
const DECK_INTRO_ASSETS = {
  backArrow: "http://localhost:3845/assets/0fefb9c4addaecf0b529d7a293ef445892229e30.svg",
  line: "http://localhost:3845/assets/803e093db72df71efaaf8c95109e3ee9bfdc159f.svg",
  therapist: "http://localhost:3845/assets/f70e29a41764a5a96757c95f892173655c9635ca.png",
  arrow: "http://localhost:3845/assets/575c016b492922251f1102116b9e3f26c39e9f15.svg",
};

/** 翻卡开始页（点击开始后进入）Figma 资源 */
const FLIP_START_ASSETS = {
  backArrow: "http://localhost:3845/assets/f6522cd071e00ea205384d98ce7cc64bf50497c3.svg",
  iconChat: "http://localhost:3845/assets/8a3da994c4929ab19128001fd99f2da337d83380.svg",
  iconVoice: "http://localhost:3845/assets/7202fdf04f05e324970e201a0a7da3cbd06d629c.svg",
  unionWhite: "http://localhost:3845/assets/1c45bdd845b0c7e3aa884ad9a2c1d837b1dd0727.svg",
  unionBlack: "http://localhost:3845/assets/9776966696b7eacfe49acfab05a84f7a6aee7ce2.svg",
  cardAssist: "http://localhost:3845/assets/69de73dea9b0ddb127bb9be1b9d7781e806223aa.svg",
};

/** 翻卡中页面 Figma 资源 */
const FLIP_INPROGRESS_ASSETS = {
  headerLine: "http://localhost:3845/assets/c571347de83a12d8673cabf1cb61021e60557bf0.svg",
  headerChat: "http://localhost:3845/assets/8a3da994c4929ab19128001fd99f2da337d83380.svg",
  headerVoice: "http://localhost:3845/assets/864017b47e17268e958ce72abc19e1dc23d8b5d0.svg",
  headerBack: "http://localhost:3845/assets/f6522cd071e00ea205384d98ce7cc64bf50497c3.svg",
  heroImage: "http://localhost:3845/assets/b7dd5fa998081f931f6a3e612212c8f17d3018c0.png",
  footerLine: "http://localhost:3845/assets/ec2ce8cb88a619e9a7418ac998d019a5ce726bcd.svg",
  dotActive: "http://localhost:3845/assets/686613eaec62b2d164dc59a88cc1f6c95454adc1.svg",
  dotInactive: "http://localhost:3845/assets/7944503a2b481ea9f8a2806ca2f088968f6539ba.svg",
  centerLine: "http://localhost:3845/assets/94716791acbb7dabb49bdea4c45c85d5cb584bd8.svg",
};

/** 翻卡中实际使用的图片列表（放在 public/flip-images/ 下） */
const FLIP_IMAGE_COUNT = 178; // 当前共有 178 张图片：1.jpg ~ 178.jpg
const FLIP_IMAGES = Array.from({ length: FLIP_IMAGE_COUNT }, (_, i) => `/flip-images/${i + 1}.jpg`);

/**
 * 问题数据结构
 * @typedef {Object} Question
 * @property {string} id - 问题唯一标识
 * @property {string} title - 问题标题
 * @property {string[]} options - 选项列表
 */

/**
 * 疗愈师卡片数据结构
 * @typedef {Object} Therapist
 * @property {string} id - 唯一标识
 * @property {string} name - 姓名
 * @property {string} desc - 简短描述
 */

/**
 * 牌阵维度卡片数据结构
 * @typedef {Object} DeckDimension
 * @property {string} id - 唯一标识
 * @property {string} title - 标题
 * @property {string} icon - 图标占位
 */

/**
 * 新手引导整体步骤类型
 * @typedef {"welcome" | "question" | "submit" | "loading" | "home" | "radarTheme" | "deckIntroFromRadar" | "flipRoom" | "flipStart" | "flipInProgress" | "deckIntroList" | "deckIntroDetail"} StepType
 */

/**
 * 整个新手引导 App 容器
 * @returns {JSX.Element}
 */
export function OnboardingApp() {
  const questions = [
    { id: "q1", title: "你认同自由比生命可贵吗？", options: ["认同", "不认同", "一半一半"] },
    { id: "q2", title: "你认为创伤需要被看见吗？", options: ["需要", "不需要", "不确定"] },
    { id: "q3", title: "你对自己目前的生活满意吗？", options: ["满意", "不满意", "一般"] },
    { id: "q4", title: "你愿意花时间照顾自己的情绪吗？", options: ["愿意", "不愿意", "看情况"] },
    { id: "q5", title: "你期待通过 OH 卡探索自己吗？", options: ["期待", "不期待", "还在观察"] },
  ];

  const therapists = [
    { id: "t1", name: "蔡晓云", desc: "OH 卡协会荣誉会员，牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复。" },
    { id: "t2", name: "蔡晓云", desc: "多次带领线下疗愈工作坊，擅长陪伴来访者面对核心创伤。" },
    { id: "t3", name: "蔡晓云", desc: "专注创伤疗愈多年，帮助来访者重新建立对生活的信任感。" },
    { id: "t4", name: "蔡晓云", desc: "牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复。" },
  ];

  const deckDimensions = [
    { id: "d1", title: "生命事件", icon: "◎" },
    { id: "d2", title: "关系链结", icon: "◎" },
    { id: "d3", title: "内在信念", icon: "◎" },
    { id: "d4", title: "情绪表达", icon: "◎" },
    { id: "d5", title: "身体记忆", icon: "◎" },
  ];

  const [step, setStep] = useState("welcome");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loadingPercent, setLoadingPercent] = useState(34);
  const [radarThemeTitle, setRadarThemeTitle] = useState("");
  /** 翻卡中页面顶部标题（跟随在翻卡开始页点击的牌） */
  const [flipTitle, setFlipTitle] = useState("生命事件");
  /** 全局 AI 记录状态：idle(未开始) | recording(记录中) | done(记录完成) */
  const [aiRecordStatus, setAiRecordStatus] = useState("idle");
/** 当前翻卡维度（oh / adult / overcome / child / partner） */
const [activeDimension, setActiveDimension] = useState("oh");
/** 每个维度选中的图片 src */
const [selectedCards, setSelectedCards] = useState({
  oh: null,
  adult: null,
  overcome: null,
  child: null,
  partner: null,
});

  const handleAgreeWelcome = () => {
    setStep("question");
    setCurrentIndex(0);
  };

  const handleLaterWelcome = () => {
    setStep("home");
  };

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handlePrevQuestion = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setStep("submit");
    }
  };

  const handleSubmit = () => {
    setStep("loading");
    setLoadingPercent(34);
  };

  useEffect(() => {
    if (step !== "loading") return;
    if (loadingPercent >= 100) return;
    const timer = setInterval(() => {
      setLoadingPercent((prev) => {
        const next = prev + 5;
        if (next >= 100) {
          clearInterval(timer);
          setStep("home");
          return 100;
        }
        return next;
      });
    }, 600);
    return () => clearInterval(timer);
  }, [step, loadingPercent]);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  /**
   * 点击右上角「AI记录」徽标：从“AI记录”切换到“AI记录中”，其余状态暂不变，
   * “记录完成”会在整个流程结束后由后续逻辑设置。
   */
  const handleAiRecordClick = () => {
    setAiRecordStatus((prev) => (prev === "idle" ? "recording" : prev));
  };

  return (
    <div className="onboarding-root">
      {step === "welcome" && (
        <WelcomeScreen onAgree={handleAgreeWelcome} onLater={handleLaterWelcome} />
      )}
      {step === "question" && (
        <QuestionScreen
          question={currentQuestion}
          index={currentIndex}
          total={totalQuestions}
          selectedOption={answers[currentQuestion?.id]}
          onSelectOption={handleSelectOption}
          onPrev={handlePrevQuestion}
          onNext={handleNextQuestion}
        />
      )}
      {step === "submit" && (
        <SubmitScreen
          questions={questions}
          answers={answers}
          onBack={() => setStep("question")}
          onSubmit={handleSubmit}
        />
      )}
      {step === "loading" && <LoadingScreen percent={loadingPercent} />}
      {step === "home" && (
        <HomeScreen
          onNavToDeckIntro={() => setStep("deckIntroList")}
          onRadarCardClick={(card) => {
            setRadarThemeTitle(card.title);
            setStep("radarTheme");
          }}
        />
      )}
      {step === "radarTheme" && (
        <RadarThemeScreen
          title={radarThemeTitle}
          onBack={() => setStep("home")}
          onDeckLearnMore={(deck) => {
            if (deck.id === "d1") setStep("deckIntroFromRadar");
            else window.alert(`去了解：${deck.name}`);
          }}
        />
      )}
      {step === "deckIntroFromRadar" && (
        <DeckIntroFromRadarScreen
          onBack={() => setStep("radarTheme")}
          onBook={() => window.alert("预约咨询师（可后续对接）")}
          onSelfStart={() => setStep("flipRoom")}
        />
      )}
      {step === "deckIntroList" && (
        <DeckIntroListScreen
          therapists={therapists}
          onBack={() => setStep("welcome")}
          onBook={() => window.alert("此处可跳转到预约疗愈师流程（暂未实现）")}
          onSelfStart={() => setStep("flipRoom")}
        />
      )}
      {step === "flipRoom" && (
        <FlipRoomScreen
          onBack={() => setStep("deckIntroFromRadar")}
          onStart={() => setStep("flipStart")}
          aiStatus={aiRecordStatus}
          onAiClick={handleAiRecordClick}
        />
      )}
      {step === "flipStart" && (
        <FlipStartScreen
          onBack={() => setStep("flipRoom")}
          aiStatus={aiRecordStatus}
          onAiClick={handleAiRecordClick}
          selectedCards={selectedCards}
          onCardStart={(dimensionId) => {
            if (dimensionId === "d1") {
              setFlipTitle("生命事件");
              setActiveDimension("oh");
            } else if (dimensionId === "d2") {
              setFlipTitle("处理方式");
              setActiveDimension("adult");
            } else if (dimensionId === "d3") {
              setFlipTitle("负面情绪");
              setActiveDimension("overcome");
            } else if (dimensionId === "d4") {
              setFlipTitle("获得的协助");
              setActiveDimension("partner");
            }
            setAiRecordStatus("recording");
            setStep("flipInProgress");
          }}
        />
      )}

      {step === "flipInProgress" && (
        <FlipInProgressScreen
          aiStatus={aiRecordStatus}
          onAiClick={handleAiRecordClick}
          onBack={() => setStep("flipStart")}
          title={flipTitle}
          activeDimension={activeDimension}
          onSelectCard={(dimensionKey, imageSrc) => {
            setSelectedCards((prev) => ({
              ...prev,
              [dimensionKey]: imageSrc,
            }));
            setAiRecordStatus("done");
            setTimeout(() => {
              setStep("flipStart");
            }, 200);
          }}
        />
      )}
    </div>
  );
}

function WelcomeScreen({ onAgree, onLater }) {
  return (
    <div className="screen screen-welcome">
      <div className="screen-header">OH 卡体验</div>
      <div className="screen-body">
        <p className="welcome-title">
          在你进入 OH 卡体验前，
          <br />
          是否愿意做一个小小的测试？
        </p>
        <div className="welcome-actions">
          <button type="button" className="btn btn-primary" onClick={onAgree}>愿意</button>
          <button type="button" className="btn btn-secondary" onClick={onLater}>之后再说</button>
        </div>
      </div>
    </div>
  );
}

function QuestionScreen({ question, index, total, selectedOption, onSelectOption, onPrev, onNext }) {
  const progressLabel = `${index + 1}/${total}`;
  return (
    <div className="screen screen-question">
      <div className="question-header">
        <span className="question-progress">{progressLabel}</span>
      </div>
      <div className="question-body">
        <p className="question-title">{question.title}</p>
        <div className="question-options">
          {question.options.map((opt) => {
            const isActive = selectedOption === opt;
            return (
              <button
                key={opt}
                type="button"
                className={"option-item" + (isActive ? " option-item-active" : "")}
                onClick={() => onSelectOption(question.id, opt)}
              >
                <span className="option-radio" />
                <span className="option-label">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="question-footer">
        <button type="button" className="nav-arrow nav-arrow-left" onClick={onPrev} disabled={index === 0}>
          ←
        </button>
        <button type="button" className="nav-arrow nav-arrow-right" onClick={onNext}>
          →
        </button>
      </div>
    </div>
  );
}

/** @param {{ questions: Question[]; answers: Record<string, string>; onBack: () => void; onSubmit: () => void }} props */
function SubmitScreen({ questions, answers, onBack, onSubmit }) {
  return (
    <div className="screen screen-submit">
      <div className="screen-header">确认你的回答</div>
      <div className="screen-body">
        <ul className="answer-list">
          {questions.map((q, idx) => (
            <li key={q.id} className="answer-item">
              <div className="answer-question">{idx + 1}. {q.title}</div>
              <div className="answer-value">{answers[q.id] || "尚未回答"}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="submit-actions">
        <button type="button" className="btn btn-secondary" onClick={onBack}>返回修改</button>
        <button type="button" className="btn btn-primary" onClick={onSubmit}>提交</button>
      </div>
    </div>
  );
}

/** @param {{ percent: number }} props */
function LoadingScreen({ percent }) {
  const [graphicError, setGraphicError] = useState(false);
  return (
    <div className="screen screen-loading">
      <div className="loading-graphic-wrap">
        {graphicError ? (
          <div className="loading-spinner" />
        ) : (
          <img
            className="loading-graphic"
            src={LOADING_GRAPHIC_SRC}
            alt=""
            onError={() => setGraphicError(true)}
          />
        )}
      </div>
      <div className="loading-text">正在根据你的问答形成主页</div>
      <div className="loading-progress-wrapper">
        <div className="loading-progress-bar">
          <div className="loading-progress-inner" style={{ width: `${percent}%` }} />
        </div>
        <div className="loading-progress-label">{percent}%</div>
      </div>
    </div>
  );
}

/** @param {{ therapists: Therapist[]; onBack: () => void; onBook: () => void; onSelfStart: () => void }} props */
function DeckIntroListScreen({ therapists, onBack, onBook, onSelfStart }) {
  return (
    <div className="screen screen-deck-intro-list">
      <div className="top-bar">
        <button type="button" className="icon-button" onClick={onBack}>←</button>
        <span className="top-bar-title">进入牌阵简介</span>
      </div>
      <div className="deck-intro-card">
        <div className="deck-intro-image" />
        <div className="deck-intro-title">3–5 牌阵</div>
        <p className="deck-intro-desc">
          此牌阵从五个维度来畅想和链结你可能有的创伤，
          并深度解答你内心最大的创伤伤口，并探索创伤从何而来，
          你是否决定好去面对它？
        </p>
      </div>
      <div className="deck-section">
        <div className="deck-section-header">
          <span className="deck-section-title">疗愈师推荐</span>
        </div>
        <div className="therapist-list">
          {therapists.map((t) => (
            <div key={t.id} className="therapist-item">
              <div className="therapist-avatar" />
              <div className="therapist-info">
                <div className="therapist-name">{t.name}</div>
                <div className="therapist-desc">{t.desc}</div>
              </div>
              <button type="button" className="therapist-link" onClick={onBook}>去预约</button>
            </div>
          ))}
        </div>
      </div>
      <div className="deck-bottom-actions">
        <button type="button" className="btn btn-outline" onClick={onBook}>预约疗愈师</button>
        <button type="button" className="btn btn-primary" onClick={onSelfStart}>自己开始</button>
      </div>
    </div>
  );
}

/**
 * 翻卡间页面
 * 要求：四张牌「生命事件 / 处理方式 / 负面情绪 / 获得的协助」
 * 从位置到设计 1:1 还原「翻卡开始」页面中的牌设计（菱形布局 + 70*100 牌样式）。
 * @param {{ onBack: () => void; onStart: () => void; aiStatus: "idle" | "recording" | "done"; onAiClick: () => void }} props
 */
function FlipRoomScreen({ onBack, onStart, aiStatus, onAiClick }) {
  const [activeId, setActiveId] = useState("");

  const handleCardClick = (id, label) => {
    setActiveId(id);
    window.alert(`${label}（可后续对接具体翻牌内容）`);
  };

  return (
    <div className="screen flip-room-root">
      <button
        type="button"
        className="flip-room-back"
        onClick={onBack}
        aria-label="返回"
      >
        <img
          src={FLIP_START_ASSETS.backArrow}
          alt=""
          className="flip-room-back-icon"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      </button>
      <h1 className="flip-room-title">欢迎来到翻卡间</h1>
      <p className="flip-room-subtitle">3–5牌阵</p>

      {/* AI 记录提示按钮 */}
      <button
        type="button"
        className="flip-room-ai-hint"
        onClick={onAiClick}
      >
        <span
          className={
            "flip-room-ai-dot" +
            (aiStatus === "recording" ? " flip-room-ai-dot-recording" : "")
          }
          aria-hidden
        />
        <span className="flip-room-ai-text">
          {aiStatus === "idle" ? "AI记录" : aiStatus === "recording" ? "AI记录中" : "记录完成"}
        </span>
      </button>

      {/* 牌区：完全复用翻卡开始页的菱形布局与样式 */}
      <div className="flip-start-cards">
        <button
          type="button"
          className="flip-start-card flip-start-card-1"
          onClick={() => handleCardClick("d1", "生命事件")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d1" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">生命事件</span>
        </button>

        <button
          type="button"
          className="flip-start-card flip-start-card-2"
          onClick={() => handleCardClick("d2", "处理方式")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d2" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">处理方式</span>
        </button>

        <button
          type="button"
          className="flip-start-card flip-start-card-3"
          onClick={() => handleCardClick("d3", "负面情绪")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d3" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">负面情绪</span>
        </button>

        <button
          type="button"
          className="flip-start-card flip-start-card-4"
          onClick={() => handleCardClick("d4", "获得的协助")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d4" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">获得的协助</span>
        </button>
      </div>

      <div className="flip-room-bottom">
        <button
          type="button"
          className="btn flip-room-start-btn"
          onClick={onStart}
        >
          点击开始
        </button>
      </div>
    </div>
  );
}

/**
 * 翻卡中页面（Figma 选中的「翻卡中」画板 1:1 还原骨架）
 * 顶部：返回 +「翻卡中」+ AI 记录状态；中间：大图和左右淡化的小图；底部：维度标签和「选定」按钮。
 * 标题（例如「生命事件 / 处理方式」）跟随在翻卡开始页点击的牌。
 */
function FlipInProgressScreen({ aiStatus, onAiClick, onBack, title, activeDimension, onSelectCard }) {
  /** 当前选中的标签：oh | adult | overcome | child | partner */
  /** 当前选中的大图 / 预览索引 */
  const [activeImageIndex, setActiveImageIndex] = useState(0);
}

  // 根据当前标签选择对应图片分组（后续你可以为每个维度配置不同的数组）
  const groupKey =
    activeDimension === "adult"
      ? "adult"
      : activeDimension === "overcome"
      ? "overcome"
      : activeDimension === "child"
      ? "child"
      : activeDimension === "partner"
      ? "partner"
      : "oh";

  const previewImages = FLIP_IMAGES.length > 0 ? FLIP_IMAGES : [FLIP_INPROGRESS_ASSETS.heroImage];

  /** 是否正在做滑动动画（节流锁） */
  const [isSliding, setIsSliding] = useState(false);
  /** 当前滑动方向：'left'（看下一张）或 'right'（看上一张）或 null，用于加方向类 */
  const [slideDirection, setSlideDirection] = useState(null);

  /** 手指横滑起点（移动端） */
  const [touchStartX, setTouchStartX] = useState(null);

  /** 真正执行切换索引（不管来源是滚轮、手指还是其它） */
  const performSlide = (direction) => {
    if (isSliding) return;
    if (!previewImages.length) return;

    if (direction === "left" && activeImageIndex >= previewImages.length - 1) return;
    if (direction === "right" && activeImageIndex <= 0) return;

    setIsSliding(true);
    setSlideDirection(direction);

    const timeout = setTimeout(() => {
      setActiveImageIndex((prev) => {
        if (direction === "left") return Math.min(prev + 1, previewImages.length - 1);
        if (direction === "right") return Math.max(prev - 1, 0);
        return prev;
      });
      setIsSliding(false);
      setSlideDirection(null);
      clearTimeout(timeout);
    }, 400); // 与 CSS 过渡时间保持一致
  };

  /** 鼠标滚轮 / 触控板横向滑动切换图片（一次滑动最多切一张） */
  const handleGalleryWheel = (e) => {
    if (!previewImages.length || isSliding) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 10) return; // 过滤微小滚动
    e.preventDefault();
    if (delta > 0) {
      performSlide("left"); // 看下一张
    } else {
      performSlide("right"); // 看上一张
    }
  };

  /** 移动端手指左右滑切换图片（一次滑动最多切一张） */
  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length > 0) {
      setTouchStartX(e.touches[0].clientX);
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX == null || isSliding) return;
    const touch = e.changedTouches && e.changedTouches[0];
    if (!touch) return;
    const diffX = touch.clientX - touchStartX;
    const threshold = 40; // 滑动超过 40px 才触发切换
    if (diffX > threshold) {
      performSlide("right");
    } else if (diffX < -threshold) {
      performSlide("left");
    }
    setTouchStartX(null);
  };

  return (
    <div className="screen flip-in-root">
      <header className="flip-in-header">
        <button
          type="button"
          className="flip-in-back"
          onClick={onBack}
          aria-label="返回"
        >
          <img
            src={FLIP_INPROGRESS_ASSETS.headerBack}
            alt=""
            className="flip-in-back-icon"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </button>
        <h1 className="flip-in-title">翻卡中</h1>
        <div className="flip-in-header-right">
          <div className="flip-in-header-icons">
            <img
              src={FLIP_INPROGRESS_ASSETS.headerChat}
              alt=""
              className="flip-in-header-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <img
              src={FLIP_INPROGRESS_ASSETS.headerVoice}
              alt=""
              className="flip-in-header-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <button
            type="button"
            className="flip-in-ai-hint"
            onClick={onAiClick}
          >
            <span
              className={
                "flip-in-ai-dot" +
                (aiStatus === "recording" ? " flip-in-ai-dot-recording" : "")
              }
              aria-hidden
            />
            <span className="flip-in-ai-text">
              {aiStatus === "idle"
                ? "AI记录"
                : aiStatus === "recording"
                ? "AI记录中"
                : "记录完成"}
            </span>
          </button>
        </div>
      </header>

      <div className="flip-in-divider" />

      <main className="flip-in-body">
        <h2 className="flip-in-section-title">{title}</h2>
        {/* 大图片区域：中间为当前图，左/右分别为 activeIndex-1 与 activeIndex+1，支持横滑切换 */}
        <div
          className={
            "flip-in-gallery" +
            (slideDirection === "left" ? " flip-in-gallery-slide-left" : "") +
            (slideDirection === "right" ? " flip-in-gallery-slide-right" : "")
          }
          onWheel={handleGalleryWheel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* 左边：占位或上一张。如果是第 0 张，用透明度 0 的 182×256 方形占位，保证布局与后续一致 */}
          <div className="flip-in-thumb flip-in-thumb-faded" style={activeImageIndex === 0 ? { opacity: 0 } : undefined}>
            {activeImageIndex > 0 && (
              <img
                src={previewImages[activeImageIndex - 1]}
                alt=""
                className="flip-in-thumb-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            )}
          </div>

          {/* 中间：当前选中的主图，黑框 245×345，透明度 100% */}
          <div className="flip-in-hero">
            <img
              src={previewImages[activeImageIndex]}
              alt=""
              className="flip-in-hero-img"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>

          {/* 右边：当前索引后一张（如果存在），黑框 182×256，透明度 50% */}
          {activeImageIndex < previewImages.length - 1 && (
            <div className="flip-in-thumb flip-in-thumb-faded">
              <img
                src={previewImages[activeImageIndex + 1]}
                alt=""
                className="flip-in-thumb-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        <div className="flip-in-select-row">
          <span className="flip-in-select-line" />
          <button
            type="button"
            className="flip-in-select-btn"
            onClick={() => {
              const currentSrc = previewImages[activeImageIndex];
              onSelectCard(activeDimension, currentSrc);
            }}
          >
            选定
          </button>
          <span className="flip-in-select-line" />
        </div>

        {/* 标签上方的灰色分隔线 */}
        <div className="flip-in-dimensions-divider" />

        <div className="flip-in-dimensions">
          <button
            type="button"
            className="flip-in-dimension"
            onClick={() => setActiveDimension("oh")}
          >
            <span
              className={
                "flip-in-dimension-label" +
                (activeDimension === "oh" ? "" : " flip-in-dimension-label-muted")
              }
            >
              OH卡
            </span>
            <span
              className={
                "flip-in-dimension-dot" +
                (activeDimension === "oh" ? " flip-in-dimension-dot-active" : "")
              }
            />
          </button>
          <button
            type="button"
            className="flip-in-dimension"
            onClick={() => setActiveDimension("adult")}
          >
            <span
              className={
                "flip-in-dimension-label" +
                (activeDimension === "adult" ? "" : " flip-in-dimension-label-muted")
              }
            >
              成年卡
            </span>
            <span
              className={
                "flip-in-dimension-dot" +
                (activeDimension === "adult" ? " flip-in-dimension-dot-active" : "")
              }
            />
          </button>
          <button
            type="button"
            className="flip-in-dimension"
            onClick={() => setActiveDimension("overcome")}
          >
            <span
              className={
                "flip-in-dimension-label" +
                (activeDimension === "overcome" ? "" : " flip-in-dimension-label-muted")
              }
            >
              克服卡
            </span>
            <span
              className={
                "flip-in-dimension-dot" +
                (activeDimension === "overcome" ? " flip-in-dimension-dot-active" : "")
              }
            />
          </button>
          <button
            type="button"
            className="flip-in-dimension"
            onClick={() => setActiveDimension("child")}
          >
            <span
              className={
                "flip-in-dimension-label" +
                (activeDimension === "child" ? "" : " flip-in-dimension-label-muted")
              }
            >
              孩童卡
            </span>
            <span
              className={
                "flip-in-dimension-dot" +
                (activeDimension === "child" ? " flip-in-dimension-dot-active" : "")
              }
            />
          </button>
          <button
            type="button"
            className="flip-in-dimension"
            onClick={() => setActiveDimension("partner")}
          >
            <span
              className={
                "flip-in-dimension-label" +
                (activeDimension === "partner" ? "" : " flip-in-dimension-label-muted")
              }
            >
              伴侣卡
            </span>
            <span
              className={
                "flip-in-dimension-dot" +
                (activeDimension === "partner" ? " flip-in-dimension-dot-active" : "")
              }
            />
          </button>
        </div>

        {/* 底部可横向滑动的小卡预览条：点击后切换主图，当前卡片透明度从 50% → 100% */}
        <div className="flip-in-preview-strip">
          {previewImages.map((src, idx) => (
            <button
              key={idx}
              type="button"
              className={
                "flip-in-preview-card" +
                (idx === activeImageIndex ? " flip-in-preview-card-active" : "")
              }
              onClick={() => setActiveImageIndex(idx)}
            >
              <img
                src={src}
                alt=""
                className="flip-in-preview-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
 
/**
 * 翻卡开始页（点击开始后进入）Figma 1:1 还原
 * 顶部：返回 +「翻卡开始」；右侧聊天气泡、麦克风图标 + AI 记录徽标
 * 中间：四张牌菱形布局，点击牌会进入选中态（黑底），并跳转到「翻卡中」页面。
 * @param {{ onBack: () => void; aiStatus: "idle" | "recording" | "done"; onAiClick: () => void; onCardStart: (id: string) => void }} props
 */
function FlipStartScreen({ onBack, aiStatus, onAiClick, onCardStart }) {
  /** 选中的牌 id（d1：生命事件；d2：处理方式；d3：负面情绪；d4：获得的协助） */
  const [activeId, setActiveId] = useState("");

  const handleCardClick = (id) => {
    setActiveId(id);
    onCardStart(id);
  };

  return (
    <div className="screen flip-start-root">
      <header className="flip-start-header">
        <div className="flip-start-left">
          <button type="button" className="flip-start-back" onClick={onBack} aria-label="返回">
            <img
              src={FLIP_START_ASSETS.backArrow}
              alt=""
              className="flip-start-back-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <span className="flip-start-back-fallback">←</span>
          </button>
          <h1 className="flip-start-title">翻卡开始</h1>
        </div>
        <div className="flip-start-right-icons">
          <img
            src={FLIP_START_ASSETS.iconChat}
            alt=""
            className="flip-start-header-icon"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
          <img
            src={FLIP_START_ASSETS.iconVoice}
            alt=""
            className="flip-start-header-icon"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>
        <button
          type="button"
          className="flip-start-ai-hint"
          onClick={onAiClick}
        >
          <span
            className={
              "flip-start-ai-dot" +
              (aiStatus === "recording" ? " flip-start-ai-dot-recording" : "")
            }
            aria-hidden
          />
          <span className="flip-start-ai-text">
            {aiStatus === "idle" ? "AI记录" : aiStatus === "recording" ? "AI记录中" : "记录完成"}
          </span>
        </button>
      </header>
      <div className="flip-start-divider" />
      <div className="flip-start-cards">
        <button
          type="button"
          className="flip-start-card flip-start-card-1"
          onClick={() => handleCardClick("d1")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d1" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">生命事件</span>
        </button>
        <button
          type="button"
          className="flip-start-card flip-start-card-2"
          onClick={() => handleCardClick("d2")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d2" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">处理方式</span>
        </button>
        <button
          type="button"
          className="flip-start-card flip-start-card-3"
          onClick={() => handleCardClick("d3")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d3" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">负面情绪</span>
        </button>
        <button
          type="button"
          className="flip-start-card flip-start-card-4"
          onClick={() => handleCardClick("d4")}
        >
          <div
            className={
              "flip-start-card-inner" +
              (activeId === "d4" ? " flip-start-card-inner--active" : "")
            }
          >
            <img
              src={FLIP_START_ASSETS.unionBlack}
              alt=""
              className="flip-start-card-icon"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          <span className="flip-start-card-label">获得的协助</span>
        </button>
      </div>
    </div>
  );
}

/**
 * 心灵雷达主题页「查看选择心灵雷达主题」Figma 1:1 还原
 * @param {{ title: string; onBack: () => void; onDeckLearnMore: (deck: { id: string; name: string }) => void }} props
 */
function RadarThemeScreen({ title, onBack, onDeckLearnMore }) {
  const decks = [
    { id: "d1", name: "身·心·灵" },
    { id: "d2", name: "生命平衡轮（12纬度）" },
    { id: "d3", name: "生命平衡轮（12纬度）" },
  ];

  return (
    <div className="screen radar-theme-root">
      <header className="radar-theme-header">
        <button type="button" className="radar-theme-back" onClick={onBack} aria-label="返回">
          <img src={RADAR_THEME_ASSETS.backArrow} alt="" className="radar-theme-back-icon" onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling?.classList.add("radar-theme-back-fallback-visible"); }} />
          <span className="radar-theme-back-fallback">←</span>
        </button>
        <h1 className="radar-theme-title">{title}</h1>
      </header>
      <main className="radar-theme-body">
        <p className="radar-theme-intro">
          生命内观是通过自己的翻牌来回顾你的生命状态，借助欧卡绕开理性防御，看见自己，情绪，关系与生命的模式，无对错，不评判，信直觉。一起来感受一下吧
        </p>
        <section className="radar-theme-section">
          <h2 className="radar-theme-section-title">推荐牌阵</h2>
          <div className="radar-theme-deck-scroll">
            {decks.map((deck) => (
              <div key={deck.id} className="radar-theme-deck-card">
                <div className="radar-theme-deck-card-top">
                  <img
                    src={RADAR_THEME_ASSETS.cardImage}
                    alt=""
                    className="radar-theme-deck-card-img"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                </div>
                <p className="radar-theme-deck-card-name">{deck.name}</p>
                <button type="button" className="radar-theme-deck-action" onClick={() => onDeckLearnMore(deck)}>
                  <span>去了解</span>
                  <img src={RADAR_THEME_ASSETS.arrow} alt="" className="radar-theme-deck-arrow" onError={(e) => { e.target.style.display = "none"; }} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/**
 * 进入牌阵简介页（身·心·灵 去了解进入）Figma 1:1 还原
 * @param {{ onBack: () => void; onBook: () => void; onSelfStart: () => void }} props
 */
function DeckIntroFromRadarScreen({ onBack, onBook, onSelfStart }) {
  const therapists = [
    { id: "t1", name: "蔡晓云", desc: "OH卡协会荣誉会员，牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复，牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复，" },
    { id: "t2", name: "蔡晓云", desc: "OH卡协会荣誉会员，牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复，牌阵创立者，深耕人的内心世界，引导最深层次的创伤修复，" },
  ];

  return (
    <div className="screen deck-intro-radar-root">
      <button type="button" className="deck-intro-radar-back" onClick={onBack} aria-label="返回">
        <img src={DECK_INTRO_ASSETS.backArrow} alt="" className="deck-intro-radar-back-icon" onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling?.classList.add("deck-intro-radar-back-fallback-visible"); }} />
        <span className="deck-intro-radar-back-fallback">←</span>
      </button>
      <div className="deck-intro-radar-hero">
        <div className="deck-intro-radar-hero-img" />
        <p className="deck-intro-radar-hero-title">3-5牌阵</p>
      </div>
      <div className="deck-intro-radar-content">
        <div className="deck-intro-radar-block">
          <h2 className="deck-intro-radar-block-title">
            <span>牌阵简介</span>
            <img src={DECK_INTRO_ASSETS.line} alt="" className="deck-intro-radar-line" onError={(e) => { e.target.style.display = "none"; }} />
          </h2>
          <p className="deck-intro-radar-desc">
            此牌阵从五个维度来畅想和链结你可能有的创伤，并深度解答你内心最大的创伤伤口，并探索创伤从何而来，你是否决定好去面对它？
          </p>
        </div>
        <div className="deck-intro-radar-block">
          <h2 className="deck-intro-radar-block-title">
            <span>疗愈师推荐</span>
            <img src={DECK_INTRO_ASSETS.line} alt="" className="deck-intro-radar-line" onError={(e) => { e.target.style.display = "none"; }} />
          </h2>
          <div className="deck-intro-radar-therapists">
            {therapists.map((t) => (
              <div key={t.id} className="deck-intro-radar-therapist">
                <div className="deck-intro-radar-therapist-main">
                  <div className="deck-intro-radar-therapist-avatar-wrap">
                    <img src={DECK_INTRO_ASSETS.therapist} alt="" className="deck-intro-radar-therapist-avatar" onError={(e) => { e.target.style.display = "none"; }} />
                    <span className="deck-intro-radar-therapist-avatar-fallback" />
                  </div>
                  <div className="deck-intro-radar-therapist-info">
                    <p className="deck-intro-radar-therapist-name">{t.name}</p>
                    <p className="deck-intro-radar-therapist-desc">{t.desc}</p>
                  </div>
                </div>
                <button type="button" className="deck-intro-radar-therapist-action" onClick={onBook}>
                  <span>去预约</span>
                  <img src={DECK_INTRO_ASSETS.arrow} alt="" className="deck-intro-radar-therapist-arrow" onError={(e) => { e.target.style.display = "none"; }} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="deck-intro-radar-actions">
        <button type="button" className="deck-intro-radar-btn" onClick={onBook}>预约咨询师</button>
        <button type="button" className="deck-intro-radar-btn" onClick={onSelfStart}>自己开始</button>
      </div>
    </div>
  );
}

/**
 * 心灵雷达卡片（Figma 选中框 1:1 还原）
 * 含：外框 131×152、四角 L 形角标、内灰区 117×119、文案「生命内观」Inter Medium 12px
 */
function RadarCard({ card, onClick }) {
  return (
    <button
      type="button"
      className="home-radar-card"
      onClick={onClick}
    >
      <div className="home-radar-frame">
        <span className="home-radar-corner home-radar-corner-tl" aria-hidden />
        <span className="home-radar-corner home-radar-corner-tr" aria-hidden />
        <span className="home-radar-corner home-radar-corner-bl" aria-hidden />
        <span className="home-radar-corner home-radar-corner-br" aria-hidden />
        <div className="home-radar-inner" />
        <span className="home-radar-label">{card.title}</span>
      </div>
    </button>
  );
}

/**
 * 心灵雷达横向滑动：手机端手指左右滑，电脑端悬停时滚轮左右滑
 * @param {{ cards: { id: string; title: string }[]; onCardClick: (card: { id: string; title: string }) => void }} props
 */
function RadarCarousel({ cards, onCardClick }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e) => {
      const dx = e.deltaX || 0;
      const dy = e.deltaY || 0;
      if (dx !== 0 || dy !== 0) {
        e.preventDefault();
        el.scrollLeft += dx + dy;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={ref}
      className="home-radar-scroll"
      role="region"
      aria-label="心灵雷达卡片"
    >
      {cards.map((card) => (
        <RadarCard
          key={card.id}
          card={card}
          onClick={() => onCardClick(card)}
        />
      ))}
    </div>
  );
}

/**
 * 主页（Figma 选中设计 1:1 还原）
 * @param {{ onNavToDeckIntro: () => void; onRadarCardClick: (card: { id: string; title: string }) => void }} props
 */
function HomeScreen({ onNavToDeckIntro, onRadarCardClick }) {
  const [activeTab, setActiveTab] = useState("主页");

  const radarCards = [
    { id: "r1", title: "生命内观" },
    { id: "r2", title: "生命内观" },
    { id: "r3", title: "生命内观" },
  ];

  const topics = [
    { id: "t1", title: "我的童年时代", sub: "超70%用户想要了解" },
    { id: "t2", title: "我的童年时代", sub: "超70%用户想要了解" },
    { id: "t3", title: "我的童年时代", sub: "超70%用户想要了解" },
  ];

  const homeTherapists = [
    { id: "h1", name: "蔡晓芸" },
    { id: "h2", name: "蔡晓芸" },
    { id: "h3", name: "蔡晓芸" },
    { id: "h4", name: "蔡晓芸" },
  ];

  return (
    <div className="home-root">
      <header className="home-header">
        <div className="home-header-left">
          <div className="home-avatar-wrap">
            <img src={HOME_ASSETS.avatar} alt="" className="home-avatar" onError={(e) => { e.target.style.display = "none"; }} />
            <span className="home-avatar-fallback" />
          </div>
          <span className="home-username">孙艺宁</span>
        </div>
        <div className="home-header-right">
          <span className="home-icon-wrap">
            <img src={HOME_ASSETS.calendar} alt="" className="home-icon" onError={(e) => { e.target.style.display = "none"; }} />
          </span>
          <span className="home-icon-wrap">
            <img src={HOME_ASSETS.bell} alt="" className="home-icon home-icon-bell" onError={(e) => { e.target.style.display = "none"; }} />
          </span>
        </div>
      </header>

      <main className="home-body">
        <section className="home-section">
          <h2 className="home-section-title">心灵雷达</h2>
          <RadarCarousel cards={radarCards} onCardClick={onRadarCardClick} />
        </section>

        <section className="home-section">
          <div className="home-section-row">
            <h2 className="home-section-title">热门OH话题</h2>
            <button type="button" className="home-more" onClick={() => window.alert("更多话题（可后续对接列表页）")}>
              更多
            </button>
          </div>
          <ul className="home-topic-list">
            {topics.map((topic) => (
              <li key={topic.id} className="home-topic-item">
                <div className="home-topic-left">
                  <div className="home-topic-icon" />
                  <div className="home-topic-text">
                    <span className="home-topic-title">{topic.title}</span>
                    <span className="home-topic-sub">{topic.sub}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="home-topic-action"
                  onClick={() => window.alert(`去了解：${topic.title}`)}
                >
                  <span>去了解</span>
                  <img src={HOME_ASSETS.arrow} alt="" className="home-topic-arrow" onError={(e) => { e.target.style.display = "none"; }} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-section">
          <h2 className="home-section-title">疗愈师推荐</h2>
          <div className="home-therapist-scroll">
            {homeTherapists.map((th) => (
              <button
                key={th.id}
                type="button"
                className="home-therapist-card"
                onClick={() => window.alert(`预约疗愈师：${th.name}`)}
              >
                <div className="home-therapist-avatar-wrap">
                  <img src={HOME_ASSETS.therapist} alt="" className="home-therapist-avatar" onError={(e) => { e.target.style.display = "none"; }} />
                  <span className="home-therapist-avatar-fallback" />
                </div>
                <span className="home-therapist-name">{th.name}</span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <nav className="home-tabbar">
        <button
          type="button"
          className={"home-tab " + (activeTab === "主页" ? "home-tab-active" : "")}
          onClick={() => setActiveTab("主页")}
        >
          <img src={HOME_ASSETS.navPerson} alt="" className="home-tab-icon" onError={(e) => { e.target.style.display = "none"; }} />
          <span>主页</span>
        </button>
        <button
          type="button"
          className={"home-tab " + (activeTab === "OH" ? "home-tab-active" : "")}
          onClick={() => { setActiveTab("OH"); onNavToDeckIntro(); }}
        >
          <img src={HOME_ASSETS.navOH} alt="" className="home-tab-icon" onError={(e) => { e.target.style.display = "none"; }} />
          <span>OH</span>
        </button>
        <button
          type="button"
          className={"home-tab " + (activeTab === "疗愈记录" ? "home-tab-active" : "")}
          onClick={() => { setActiveTab("疗愈记录"); window.alert("疗愈记录（可后续对接）"); }}
        >
          <img src={HOME_ASSETS.navPerson} alt="" className="home-tab-icon" onError={(e) => { e.target.style.display = "none"; }} />
          <span>疗愈记录</span>
        </button>
        <button
          type="button"
          className={"home-tab " + (activeTab === "我的" ? "home-tab-active" : "")}
          onClick={() => { setActiveTab("我的"); window.alert("我的（可后续对接）"); }}
        >
          <img src={HOME_ASSETS.navPerson} alt="" className="home-tab-icon" onError={(e) => { e.target.style.display = "none"; }} />
          <span>我的</span>
        </button>
      </nav>
    </div>
  );
}
