const fields = {
  title: document.querySelector("#title"),
  role: document.querySelector("#role"),
  storyType: document.querySelector("#storyType"),
  careerFocus: document.querySelector("#careerFocus"),
  rawNotes: document.querySelector("#rawNotes"),
  happened: document.querySelector("#happened"),
  challenge: document.querySelector("#challenge"),
  actions: document.querySelector("#actions"),
  skills: document.querySelector("#skills"),
  result: document.querySelector("#result"),
  metrics: document.querySelector("#metrics"),
  learned: document.querySelector("#learned"),
  fit: document.querySelector("#fit"),
  resumeContext: document.querySelector("#resumeContext"),
  jobContext: document.querySelector("#jobContext")
};

const outputIds = {
  fullStarText: document.querySelector("#fullStarText"),
  naturalText: document.querySelector("#naturalText"),
  sixtyText: document.querySelector("#sixtyText"),
  twoMinuteText: document.querySelector("#twoMinuteText"),
  resumeOutputText: document.querySelector("#resumeOutputText"),
  linkedinText: document.querySelector("#linkedinText"),
  questionsText: document.querySelector("#questionsText")
};

const form = document.querySelector("#storyForm");
const clearButton = document.querySelector("#clearButton");
const topGenerateButton = document.querySelector("#generateTopButton");
const outputPanel = document.querySelector("#outputPanel");
const missingInfo = document.querySelector("#missingInfo");
const toast = document.querySelector("#toast");
const resumeFile = document.querySelector("#resumeFile");
const jobFile = document.querySelector("#jobFile");
const strengthLabel = document.querySelector("#strengthLabel");
const strengthFill = document.querySelector("#strengthFill");
const strengthNotes = document.querySelector("#strengthNotes");
const startRecordingButton = document.querySelector("#startRecording");
const stopRecordingButton = document.querySelector("#stopRecording");
const downloadRecording = document.querySelector("#downloadRecording");
const recordPreview = document.querySelector("#recordPreview");
const recordMode = document.querySelector("#recordMode");
const practiceQuestion = document.querySelector("#practiceQuestion");
const customPracticeQuestion = document.querySelector("#customPracticeQuestion");
const practiceAnswer = document.querySelector("#practiceAnswer");
const coachFeedback = document.querySelector("#coachFeedback");
const currentPracticeQuestion = document.querySelector("#currentPracticeQuestion");
const coachEmail = document.querySelector("#coachEmail");
const emailPracticeButton = document.querySelector("#emailPractice");
const copyAllButton = document.querySelector("#copyAll");
const downloadStoryButton = document.querySelector("#downloadStory");
const saveAnswerButton = document.querySelector("#saveAnswer");
const copyCollectionButton = document.querySelector("#copyCollection");
const downloadCollectionButton = document.querySelector("#downloadCollection");
const clearCollectionButton = document.querySelector("#clearCollection");
const emailCollectionButton = document.querySelector("#emailCollection");
const collectionEmail = document.querySelector("#collectionEmail");
const collectionList = document.querySelector("#collectionList");
const pageTabs = document.querySelectorAll(".page-tab");
const appPages = document.querySelectorAll(".app-page");

let mediaRecorder;
let mediaStream;
let recordedChunks = [];
let recordingUrl = "";
const collectionStorageKey = "starStoryBuilderCollection";

// Edit these labels to change the prompts, follow-up questions, or generated section names later.
const followUpQuestions = {
  rawNotes: "If you are starting from raw notes, add anything you remember: what happened, what you did, what changed, and what feedback you received.",
  happened: "What was happening around this story? Add the team, project, customer, deadline, or problem.",
  challenge: "What were you personally responsible for? Add the goal or challenge you owned.",
  actions: "What specific steps did you take? Use 'I' statements so your role is clear.",
  skills: "What skills, tools, systems, or habits did you use?",
  result: "What changed because of your work? Add the outcome, even if it was small.",
  metrics: "Do you have a number, feedback quote, time saved, error reduced, or other real outcome?",
  learned: "What did you learn, or what would you do differently next time?"
};

const storyTypeCoach = {
  "not-sure": {
    label: "not sure yet",
    angle: "finding the clearest thread first: what happened, what you personally did, and what changed afterward",
    question: "Tell me about a work experience you are proud of or learned from.",
    prompt: "What part of this story do you want the interviewer to understand about you?"
  },
  "problem-solving": {
    label: "problem-solving or process improvement",
    angle: "showing how you noticed a friction point, tried a practical fix, and made work easier or more reliable",
    question: "Tell me about a time you improved a process or solved a problem.",
    prompt: "What was inefficient, confusing, slow, or error-prone before your work?"
  },
  teamwork: {
    label: "teamwork or collaboration",
    angle: "showing how you supported others, communicated clearly, and helped the group move forward",
    question: "Tell me about a time you worked well with a team.",
    prompt: "Who did you work with, and what did the team need from you?"
  },
  customer: {
    label: "customer or user support",
    angle: "showing how you listened, clarified the need, and improved someone's experience",
    question: "Tell me about a time you helped a customer or user.",
    prompt: "Who needed help, and what would a good experience look like for them?"
  },
  learning: {
    label: "learning a new tool or skill",
    angle: "showing how you learned quickly, asked useful questions, and applied the skill in real work",
    question: "Tell me about a time you had to learn something new.",
    prompt: "What was new to you, and how did you get up to speed?"
  },
  feedback: {
    label: "using feedback or recovering from a mistake",
    angle: "showing maturity, coachability, and how you changed your approach after learning something",
    question: "Tell me about a time you used feedback to improve.",
    prompt: "What feedback did you receive, and what did you change afterward?"
  },
  leadership: {
    label: "leadership or taking initiative",
    angle: "showing how you stepped up, organized next steps, and helped others make progress",
    question: "Tell me about a time you took initiative.",
    prompt: "What did you take ownership of before someone had to ask?"
  },
  communication: {
    label: "communication or explaining something clearly",
    angle: "showing how you made information clearer, reduced confusion, or helped people align",
    question: "Tell me about a time you communicated something important.",
    prompt: "What needed to be clearer, and how did you adapt your message?"
  },
  other: {
    label: "custom story",
    angle: "choosing the details that best show your ownership, judgment, and growth",
    question: "Tell me about an experience that shows how you work.",
    prompt: "What should this story prove about how you work?"
  }
};

const careerFocusCoach = {
  "not-sure": {
    label: "early-career role",
    skills: ["communication", "follow-through", "learning quickly", "ownership"],
    impact: "shows reliability, growth, and readiness to contribute in a professional setting",
    question: "How does this show the way you learn, communicate, or take ownership?"
  },
  technology: {
    label: "technology, IT, data, or systems role",
    skills: ["troubleshooting", "documentation", "systems thinking", "user support", "data accuracy"],
    impact: "connects to clearer systems, fewer repeat issues, better user support, or more reliable data",
    question: "What tool, system, data, or user issue did your work improve?"
  },
  "customer-service": {
    label: "customer service, client support, or user support role",
    skills: ["active listening", "clear communication", "service mindset", "follow-up", "problem solving"],
    impact: "connects to a smoother customer experience, faster support, clearer expectations, or stronger trust",
    question: "How did your actions make the experience easier, clearer, or more helpful for the customer or user?"
  },
  operations: {
    label: "operations, logistics, or process support role",
    skills: ["process improvement", "organization", "attention to detail", "coordination", "time management"],
    impact: "connects to saving time, reducing confusion, improving handoffs, or making a process more reliable",
    question: "What process, handoff, timeline, or detail became easier because of your work?"
  },
  "business-admin": {
    label: "business, project, or administrative support role",
    skills: ["organization", "communication", "prioritization", "documentation", "stakeholder support"],
    impact: "connects to helping a team stay organized, communicate clearly, and move work forward",
    question: "How did your work help the team stay organized, aligned, or prepared?"
  },
  "finance-risk": {
    label: "finance, compliance, risk, or quality role",
    skills: ["accuracy", "attention to detail", "documentation", "quality control", "risk awareness"],
    impact: "connects to reducing errors, improving accuracy, protecting quality, or making information easier to review",
    question: "What did you do that improved accuracy, quality, consistency, or confidence in the work?"
  },
  "health-community": {
    label: "healthcare, community, or people support role",
    skills: ["empathy", "clear communication", "confidentiality", "follow-through", "service mindset"],
    impact: "connects to a better experience for people, clearer communication, trust, or dependable support",
    question: "How did your work support a person, team, patient, member, or community need?"
  },
  "creative-marketing": {
    label: "marketing, communications, or creative role",
    skills: ["audience awareness", "clear messaging", "creativity", "collaboration", "feedback use"],
    impact: "connects to clearer messaging, better engagement, stronger materials, or a better audience experience",
    question: "How did your work make the message, content, or experience clearer for the audience?"
  },
  other: {
    label: "mixed or custom role",
    skills: ["adaptability", "communication", "ownership", "problem solving"],
    impact: "connects to the practical value your work created for a team, customer, process, or project",
    question: "What broader value did your work create for the team, customer, process, or project?"
  }
};

const starterTemplates = {
  process: {
    storyType: "problem-solving",
    title: "Improving a process",
    rawNotes: "I noticed a process was taking extra time or causing confusion. I looked for the main issue, tried a small improvement, asked for feedback, and helped make the work easier for the team.",
    fit: "Tell me about a time you solved a problem or improved a process"
  },
  teamwork: {
    storyType: "teamwork",
    title: "Supporting a teammate",
    rawNotes: "A teammate or group needed support during a busy or unclear moment. I helped by communicating, sharing information, following through on my part, and making sure the work kept moving.",
    fit: "Tell me about a time you worked with a team"
  },
  learning: {
    storyType: "learning",
    title: "Learning a new tool",
    rawNotes: "I needed to learn a tool, system, or skill that was new to me. I practiced, asked questions, used available resources, and applied what I learned to complete real work.",
    fit: "Tell me about a time you learned something new"
  },
  customer: {
    storyType: "customer",
    title: "Helping a customer or user",
    rawNotes: "A customer or user needed help understanding or fixing something. I listened, clarified the issue, took action, followed up, and helped create a better experience.",
    fit: "Tell me about a time you helped a customer or user"
  }
};

const starterText = "Add your notes, then click Build my story. Your drafts will appear here.";
Object.values(outputIds).forEach((element) => {
  element.textContent = starterText;
});

function getData() {
  const data = {};
  Object.entries(fields).forEach(([key, field]) => {
    data[key] = field.value.trim();
  });
  data.entryMode = document.querySelector("input[name='entryMode']:checked")?.value || "guided";
  data.impacts = Array.from(document.querySelectorAll("#impactOptions input:checked")).map((box) => box.value);
  return data;
}

function sentence(text) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return /[.!?]$/.test(clean) ? clean : `${clean}.`;
}

function joinSentence(parts) {
  return parts.filter(Boolean).map(sentence).join(" ");
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function containsPersonalAction(text) {
  return /\b(i|me|my|mine)\b/i.test(text);
}

function hasSpecificDetail(data) {
  const combined = Object.values(data).flat().join(" ");
  return /\d|because|so that|which helped|feedback|customer|team|tool|system|template|process/i.test(combined);
}

function sourceOrPrompt(value, prompt, rawNotes) {
  if (value) return value;
  if (rawNotes) return `[Pull this from your raw notes if it is included: ${prompt}]`;
  return `[${prompt}]`;
}

function contextSummary(data) {
  const parts = [];
  if (data.resumeContext) parts.push(`Resume context to connect: ${shorten(data.resumeContext, 180)}`);
  if (data.jobContext) parts.push(`Target role context to connect: ${shorten(data.jobContext, 180)}`);
  return parts.join("\n");
}

function shorten(text, limit) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean;
}

function contextKeywords(data) {
  const career = getCareerCoach(data);
  const text = `${data.fit} ${data.jobContext} ${data.resumeContext} ${career.skills.join(" ")}`.toLowerCase();
  const matches = [
    "communication",
    "teamwork",
    "customer",
    "data",
    "process",
    "problem solving",
    "leadership",
    "documentation",
    "technology",
    "project",
    "quality",
    "service"
  ].filter((word) => text.includes(word));
  return [...new Set(matches)].slice(0, 3);
}

function getStoryCoach(data) {
  return storyTypeCoach[data.storyType] || storyTypeCoach["problem-solving"];
}

function getCareerCoach(data) {
  return careerFocusCoach[data.careerFocus] || careerFocusCoach["not-sure"];
}

function impactPhrase(data) {
  if (!data.impacts.length) return "";
  const list = data.impacts.join(", ").replace(/, ([^,]*)$/, ", and $1");
  return `This connects to broader value because it ${list}.`;
}

function missingQuestions(data) {
  const needed = data.rawNotes
    ? ["actions", "skills", "result", "learned"]
    : ["happened", "challenge", "actions", "skills", "result", "learned"];
  const missing = needed.filter((key) => !data[key]).map((key) => followUpQuestions[key]);
  if (data.entryMode === "raw" && !data.rawNotes) missing.unshift(followUpQuestions.rawNotes);
  if (!data.metrics) missing.push(followUpQuestions.metrics);
  return missing;
}

function buildFullStar(data) {
  const coach = getStoryCoach(data);
  const career = getCareerCoach(data);
  const title = data.title || "Untitled STAR story";
  const role = data.role ? `Role/team: ${data.role}` : "Role/team: Add your role or team.";
  const situation = sourceOrPrompt(data.happened, "Add the situation: what was going on, who was involved, and why it mattered.", data.rawNotes);
  const task = sourceOrPrompt(data.challenge, "Add the task: what you were responsible for or trying to improve.", data.rawNotes);
  const action = sourceOrPrompt(data.actions, "Add your actions: what you personally did, using 'I' statements.", data.rawNotes);
  const skills = data.skills ? `I used ${data.skills}.` : "[Add the skills, tools, or systems you used.]";
  const result = sourceOrPrompt(data.result, "Add the result: what changed because of your work.", data.rawNotes);
  const metrics = data.metrics ? `Real evidence: ${data.metrics}` : "Real evidence: Add any numbers, feedback, outcomes, or examples you can honestly support.";
  const learned = sourceOrPrompt(data.learned, "Add what you learned or what you would do differently next time.", data.rawNotes);
  const impact = impactPhrase(data);
  const rawNoteBlock = data.rawNotes ? `\nRaw notes to use:\n${sentence(data.rawNotes)}\n` : "";
  const context = contextSummary(data);
  const contextBlock = context ? `\nRole fit context:\n${context}\n` : "";

  return `${title}
${role}
Story type: ${coach.label}
Career focus: ${career.label}
${rawNoteBlock}${contextBlock}

Situation:
${sentence(situation)}

Task:
${sentence(task)}

Action:
${joinSentence([action, skills])}

Result:
${joinSentence([result, metrics, impact])}

Reflection:
${sentence(learned)}

Coach angle:
Use this as a ${coach.label} story by ${coach.angle}.

Early-career role angle:
For a ${career.label}, this story can highlight ${career.skills.slice(0, 3).join(", ")}. ${career.impact}.`;
}

function buildNaturalSpoken(data) {
  const coach = getStoryCoach(data);
  const career = getCareerCoach(data);
  return joinSentence([
    data.role ? `A good example from my time with ${data.role} is ${data.title || "a situation where I had to step up"}` : `A good example is ${data.title || "a situation where I had to step up"}`,
    data.happened || (data.rawNotes ? `The rough situation was ${shorten(data.rawNotes, 150)}` : "[Add one quick sentence about what was happening]"),
    data.challenge ? `What I needed to do was ${data.challenge.charAt(0).toLowerCase()}${data.challenge.slice(1)}` : `[Add the responsibility or goal. For this type of story, ask yourself: ${coach.prompt}]`,
    data.actions ? `I handled it by ${data.actions.charAt(0).toLowerCase()}${data.actions.slice(1)}` : "[Add two or three specific things you personally did]",
    data.skills ? `That used ${data.skills}` : "",
    data.result ? `The result was ${data.result.charAt(0).toLowerCase()}${data.result.slice(1)}` : "[Add what changed afterward]",
    data.metrics ? `One detail I can point to is ${data.metrics.charAt(0).toLowerCase()}${data.metrics.slice(1)}` : "",
    data.learned ? `What I took from it was ${data.learned.charAt(0).toLowerCase()}${data.learned.slice(1)}` : "[Add what you learned]",
    data.careerFocus && data.careerFocus !== "not-sure" ? `That connects to ${career.label} because it shows ${career.skills.slice(0, 2).join(" and ")}` : ""
  ]);
}

function buildSixty(data) {
  return joinSentence([
    data.role ? `In my role on ${data.role}` : "[Add your role or team]",
    data.happened || (data.rawNotes ? `[Use this raw-note context: ${shorten(data.rawNotes, 140)}]` : "[Add the situation]"),
    data.challenge ? `My goal was to ${data.challenge.charAt(0).toLowerCase()}${data.challenge.slice(1)}` : "[Add your goal or responsibility]",
    data.actions || "[Add the specific actions you personally took]",
    data.result || "[Add the result or impact]",
    data.learned ? `I learned that ${data.learned.charAt(0).toLowerCase()}${data.learned.slice(1)}` : "[Add what you learned]"
  ]);
}

function buildTwoMinute(data) {
  const career = getCareerCoach(data);
  return `${buildSixty(data)}

The part I would emphasize in an interview is my personal contribution: ${sentence(data.actions || "I still need to add the specific actions I took.")}
The skills I can point to are: ${sentence(data.skills || "I still need to name the skills, tools, or systems I used.")}
The impact was: ${sentence(data.result || "I still need to add the outcome or change that happened.")}
${data.metrics ? `A concrete detail I can include is: ${sentence(data.metrics)}` : "A concrete detail I should still add is a real number, feedback note, time saved, error reduced, or other measurable outcome."}
Role connection: For a ${career.label}, I would connect this to ${career.skills.slice(0, 3).join(", ")} and explain how it ${career.impact}.`;
}

function buildResume(data) {
  const career = getCareerCoach(data);
  const verb = data.actions ? "Improved" : "Contributed to";
  const focus = data.title || data.challenge || (data.rawNotes ? shorten(data.rawNotes, 70) : "a team project");
  const skills = data.skills ? ` using ${data.skills}` : ` using ${career.skills.slice(0, 2).join(" and ")}`;
  const result = data.result ? `, resulting in ${data.result.charAt(0).toLowerCase()}${data.result.slice(1)}` : ", with impact to be added";
  const metrics = data.metrics ? ` (${data.metrics})` : "";
  return `- ${verb} ${focus}${skills}${result}${metrics}.`;
}

function buildLinkedIn(data) {
  const career = getCareerCoach(data);
  return joinSentence([
    data.role ? `As part of ${data.role}, I worked on ${data.title || "[add the story title]"}` : `I worked on ${data.title || "[add the story title]"}`,
    data.happened || (data.rawNotes ? `The rough context was ${shorten(data.rawNotes, 150)}` : ""),
    data.actions ? `I took ownership by ${data.actions.charAt(0).toLowerCase()}${data.actions.slice(1)}` : "[Add the specific actions you personally took]",
    data.skills ? `This helped me practice ${data.skills}` : "",
    data.result ? `The result was ${data.result.charAt(0).toLowerCase()}${data.result.slice(1)}` : "",
    data.learned ? `I learned ${data.learned.charAt(0).toLowerCase()}${data.learned.slice(1)}` : "",
    data.careerFocus && data.careerFocus !== "not-sure" ? `I am building early-career strengths in ${career.skills.slice(0, 3).join(", ")} for ${career.label}` : ""
  ]);
}

function buildQuestions(data) {
  const coach = getStoryCoach(data);
  const career = getCareerCoach(data);
  const fit = data.fit || contextKeywords(data).join(", ") || "this kind of role";
  const keywords = contextKeywords(data);
  const questions = [
    `1. ${coach.question}`,
    "2. Tell me about a time you took ownership of a task or project.",
    data.impacts.includes("improved communication")
      ? "3. Tell me about a time you improved communication on a team."
      : data.impacts.includes("helped a customer or user")
        ? "3. Tell me about a time you helped a customer or user."
        : "3. Tell me about a time you learned from a challenge and improved your approach."
  ];

  if (keywords.length) {
    questions.push(`\nRole fit angle: This story may connect to ${keywords.join(", ")} based on the resume/job context you added.`);
  }

  if (data.careerFocus && data.careerFocus !== "not-sure") {
    questions.push(`Career focus prompt: ${career.question}`);
  }

  questions.push(`Follow-up angle: Connect it back to ${fit} by naming the skill, action, and result in one sentence.`);

  return questions.join("\n");
}

function calculateStrength(data) {
  const checks = [
    Boolean((data.happened && data.challenge) || data.rawNotes),
    Boolean(data.actions && containsPersonalAction(data.actions)),
    Boolean(data.skills),
    Boolean(data.result || data.metrics || data.impacts.length),
    Boolean(data.learned),
    hasSpecificDetail(data),
    wordCount(Object.values(data).flat().join(" ")) <= 320 && wordCount(Object.values(data).flat().join(" ")) > 0
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const notes = [];
  if (!checks[0]) notes.push("Add one sentence of context so the listener knows what was happening.");
  if (!checks[1]) notes.push("Add clear 'I' actions so your personal contribution stands out.");
  if (!checks[2]) notes.push("Name the skills, tools, or systems you used.");
  if (!checks[3]) notes.push("Add an outcome, impact, feedback, or business value.");
  if (!checks[4]) notes.push("Add what you learned so the story shows growth.");
  if (!notes.length) notes.push("This is interview-ready. Practice it out loud and keep it conversational.");

  let label = "Strong start";
  if (score >= 85) label = "Interview-ready";
  else if (score >= 65) label = "Almost there";
  else if (score >= 35) label = "Good start, needs detail";

  return { score, label, notes: notes.slice(0, 3) };
}

function updateStrength(data) {
  const strength = calculateStrength(data);
  strengthLabel.textContent = `${strength.label} (${strength.score}%)`;
  strengthFill.style.width = `${strength.score}%`;
  strengthNotes.innerHTML = strength.notes.map((note) => `<li>${note}</li>`).join("");
}

function updateChecklist(data) {
  const totalWords = wordCount(Object.values(data).flat().join(" "));
  const checks = {
    context: Boolean((data.happened && data.challenge) || data.rawNotes),
    actions: Boolean(data.actions && containsPersonalAction(data.actions)),
    skills: Boolean(data.skills),
    impact: Boolean(data.result || data.metrics || data.impacts.length),
    learning: Boolean(data.learned),
    specific: hasSpecificDetail(data),
    length: totalWords > 0 && totalWords <= 260
  };

  Object.entries(checks).forEach(([key, complete]) => {
    const item = document.querySelector(`[data-check="${key}"]`);
    item.classList.toggle("complete", complete);
  });
}

function updateSuggestions(data) {
  const suggestions = [];
  if (!data.metrics) suggestions.push("Add a number, feedback note, time saved, error reduced, or other measurable outcome.");
  if (!data.skills) suggestions.push("Name the tools, systems, or skills you used.");
  if (!containsPersonalAction(data.actions)) suggestions.push("Clarify your specific role with an 'I' statement.");
  if (data.rawNotes && !data.happened) suggestions.push("Pull one sentence from your raw notes into the Situation field.");
  if ((data.resumeContext || data.jobContext) && !data.fit) suggestions.push("Add the interview question or target role this story should fit.");
  if (!data.careerFocus || data.careerFocus === "not-sure") suggestions.push("Choose a Career Focus if you want the wording to feel more tailored to a role area.");
  if (!data.impacts.length) suggestions.push("Choose at least one Business Impact Translator value.");
  if (!data.learned) suggestions.push("Add what you learned or what you would do differently next time.");
  if (!suggestions.length) suggestions.push("Nice shape. Now practice saying it out loud and trim anything that feels extra.");

  document.querySelector("#suggestions").innerHTML = suggestions.map((item) => `<li>${item}</li>`).join("");
}

function renderMissingInfo(data) {
  const questions = missingQuestions(data);
  if (!questions.length) {
    missingInfo.classList.add("hidden");
    missingInfo.textContent = "";
    return;
  }

  missingInfo.classList.remove("hidden");
  missingInfo.innerHTML = `<strong>A few helpful follow-up questions:</strong><ul>${questions
    .slice(0, 4)
    .map((question) => `<li>${question}</li>`)
    .join("")}</ul>`;
}

function showPage(pageName) {
  pageTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.page === pageName);
  });
  appPages.forEach((page) => {
    page.classList.toggle("active", page.id === `page-${pageName}`);
  });
  document.querySelector(".page-tabs").scrollIntoView({ behavior: "smooth", block: "start" });
}

function generateStory() {
  const data = getData();
  outputIds.fullStarText.textContent = buildFullStar(data);
  outputIds.naturalText.textContent = buildNaturalSpoken(data);
  outputIds.sixtyText.textContent = buildSixty(data);
  outputIds.twoMinuteText.textContent = buildTwoMinute(data);
  outputIds.resumeOutputText.textContent = buildResume(data);
  outputIds.linkedinText.textContent = buildLinkedIn(data);
  outputIds.questionsText.textContent = buildQuestions(data);
  updateChecklist(data);
  updateSuggestions(data);
  updateStrength(data);
  renderMissingInfo(data);
  showPage("outputs");
}

function buildAllOutputsText() {
  return `Full STAR story
${outputIds.fullStarText.textContent}

Natural spoken version
${outputIds.naturalText.textContent}

60-second version
${outputIds.sixtyText.textContent}

2-minute interview version
${outputIds.twoMinuteText.textContent}

Resume bullet
${outputIds.resumeOutputText.textContent}

LinkedIn/about-me version
${outputIds.linkedinText.textContent}

Interview questions
${outputIds.questionsText.textContent}`;
}

function loadCollection() {
  try {
    return JSON.parse(localStorage.getItem(collectionStorageKey)) || [];
  } catch (error) {
    return [];
  }
}

function saveCollection(collection) {
  localStorage.setItem(collectionStorageKey, JSON.stringify(collection));
  renderCollection();
}

function collectionText(collection = loadCollection()) {
  if (!collection.length) return "No saved STAR stories yet.";

  return collection
    .map((item, index) => `Saved story ${index + 1}: ${item.title}
Saved: ${item.savedAt}

${item.text}`)
    .join("\n\n---\n\n");
}

function ensureCurrentStoryBuilt() {
  if (outputIds.fullStarText.textContent === starterText) {
    const data = getData();
    outputIds.fullStarText.textContent = buildFullStar(data);
    outputIds.naturalText.textContent = buildNaturalSpoken(data);
    outputIds.sixtyText.textContent = buildSixty(data);
    outputIds.twoMinuteText.textContent = buildTwoMinute(data);
    outputIds.resumeOutputText.textContent = buildResume(data);
    outputIds.linkedinText.textContent = buildLinkedIn(data);
    outputIds.questionsText.textContent = buildQuestions(data);
    updateChecklist(data);
    updateSuggestions(data);
    updateStrength(data);
    renderMissingInfo(data);
  }
}

function saveCurrentAnswer() {
  ensureCurrentStoryBuilt();
  const data = getData();
  const collection = loadCollection();
  collection.unshift({
    id: Date.now().toString(),
    title: data.title || "Untitled STAR story",
    savedAt: new Date().toLocaleString(),
    text: buildAllOutputsText()
  });
  saveCollection(collection);
  showToast("Answer saved");
}

function renderCollection() {
  const collection = loadCollection();
  if (!collection.length) {
    collectionList.innerHTML = `<p class="section-note">No saved answers yet. Build a story, then save it here before creating another one.</p>`;
    return;
  }

  collectionList.innerHTML = collection
    .map(
      (item) => `<article class="collection-item">
        <h4>${escapeHtml(item.title)}</h4>
        <p class="section-note">Saved ${escapeHtml(item.savedAt)}</p>
        <div class="collection-item-actions">
          <button class="small-button" type="button" data-copy-saved="${item.id}">Copy</button>
          <button class="small-button" type="button" data-remove-saved="${item.id}">Remove</button>
        </div>
      </article>`
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadStoryText() {
  const data = getData();
  const filename = `${(data.title || "star-story").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "star-story"}.txt`;
  downloadTextFile(filename, buildAllOutputsText());
  showToast("Story downloaded");
}

function downloadCollection() {
  downloadTextFile("star-story-collection.txt", collectionText());
  showToast("Collection downloaded");
}

function emailCollection() {
  const to = collectionEmail.value.trim();
  const subject = encodeURIComponent("STAR story collection for feedback");
  const body = encodeURIComponent(`Hi,

I'm sharing a few STAR stories for feedback.

${collectionText()}

Thanks!`);
  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${subject}&body=${body}`;
}

async function copyText(text) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      // Some browsers block clipboard writes from file pages, so use the older selection fallback.
    }
  }

  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.left = "-999px";
  document.body.appendChild(helper);
  helper.select();
  document.execCommand("copy");
  helper.remove();
}

function showToast(message = "Copied") {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1600);
}

function loadTextFile(input, target) {
  const file = input.files?.[0];
  if (!file) return;

  if (!/\.(txt|md|text)$/i.test(file.name)) {
    showToast("Paste PDF or Word details into the box");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    target.value = String(reader.result || "").trim();
    const data = getData();
    updateChecklist(data);
    updateSuggestions(data);
    updateStrength(data);
    showToast("Text loaded");
  });
  reader.readAsText(file);
}

function applyStarter(kind) {
  const starter = starterTemplates[kind];
  if (!starter) return;

  fields.storyType.value = starter.storyType;
  fields.title.value = starter.title;
  fields.rawNotes.value = starter.rawNotes;
  fields.fit.value = starter.fit;
  const data = getData();
  updateChecklist(data);
  updateSuggestions(data);
  updateStrength(data);
  showToast("Starter added");
  showPage("build");
}

function updatePracticeQuestionFromStoryType() {
  const data = getData();
  const coach = getStoryCoach(data);
  practiceQuestion.options[0].textContent = coach.question;
  practiceQuestion.options[0].value = coach.question;
  practiceQuestion.value = coach.question;
  updateCurrentPracticeQuestion();
}

function getSelectedPracticeQuestion() {
  if (practiceQuestion.value === "custom") {
    return customPracticeQuestion.value.trim() || "Custom practice question";
  }
  return practiceQuestion.value;
}

function updateCurrentPracticeQuestion() {
  currentPracticeQuestion.textContent = getSelectedPracticeQuestion();
}

function analyzePracticeAnswer() {
  const answer = practiceAnswer.value.trim();
  if (!answer) {
    coachFeedback.innerHTML = "<p>Add a few sentences and the coach will respond here.</p>";
    return;
  }

  const words = wordCount(answer);
  const positives = [];
  const wonders = [];
  const lower = answer.toLowerCase();

  if (containsPersonalAction(answer)) positives.push("You are using first-person language, which helps the listener hear your ownership.");
  else wonders.push("I wonder what one or two sentences could start with 'I' to make your role clearer.");

  if (/\d|percent|minutes|hours|days|weeks|saved|reduced|increased|improved|faster|feedback/i.test(answer)) {
    positives.push("You included evidence of impact, which makes the answer easier to trust.");
  } else {
    wonders.push("I wonder if there is a number, feedback quote, time saved, or outcome you could add.");
  }

  if (/learned|next time|differently|realized|practice|improve/i.test(answer)) {
    positives.push("You included reflection, which makes the answer feel mature and coachable.");
  } else {
    wonders.push("I wonder what you learned, or what you would do differently next time.");
  }

  if (/team|customer|user|manager|lead|partner|stakeholder|teammate/i.test(answer)) {
    positives.push("You named people or audience, which gives the story useful context.");
  } else {
    wonders.push("I wonder who was affected by the work: a teammate, customer, user, manager, or team.");
  }

  if (words < 45) wonders.push("I wonder what detail would help this feel complete: context, action, result, or learning.");
  if (words > 220) wonders.push("I wonder what could be trimmed so the strongest action and result stand out faster.");
  if (lower.includes("we ") && !lower.includes(" i ")) wonders.push("I wonder where you can separate what the team did from what you personally did.");

  if (!positives.length) positives.push("You have a starting point. That is enough to begin shaping the answer.");

  coachFeedback.innerHTML = `
    <h4>What is already working</h4>
    <ul>${positives.slice(0, 3).map((item) => `<li>${item}</li>`).join("")}</ul>
    <h4>I wonder...</h4>
    <ul>${wonders.slice(0, 4).map((item) => `<li>${item}</li>`).join("") || "<li>I wonder if practicing this out loud would help you make it sound even more natural.</li>"}</ul>
  `;
}

function stopMediaTracks() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
}

async function startRecording() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    showToast("Recording is not supported in this browser");
    return;
  }

  const mode = recordMode.value;
  recordedChunks = [];
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = "";
  downloadRecording.classList.add("hidden");
  recordPreview.classList.remove("has-media");

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: mode === "video"
    });
    recordPreview.srcObject = mediaStream;
    recordPreview.muted = true;
    recordPreview.classList.add("has-media");
    await recordPreview.play().catch(() => {});

    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    });
    mediaRecorder.addEventListener("stop", () => {
      const blob = new Blob(recordedChunks, { type: "video/webm" });
      recordingUrl = URL.createObjectURL(blob);
      recordPreview.srcObject = null;
      recordPreview.src = recordingUrl;
      recordPreview.muted = false;
      downloadRecording.href = recordingUrl;
      downloadRecording.download = mode === "video" ? "star-practice-video.webm" : "star-practice-audio.webm";
      downloadRecording.classList.remove("hidden");
      stopMediaTracks();
      showToast("Recording ready");
    });

    mediaRecorder.start();
    startRecordingButton.disabled = true;
    stopRecordingButton.disabled = false;
    showToast("Recording started");
  } catch (error) {
    stopMediaTracks();
    showToast("Camera or mic permission was blocked");
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  startRecordingButton.disabled = false;
  stopRecordingButton.disabled = true;
}

function createEmailDraft() {
  const data = getData();
  const to = coachEmail.value.trim();
  const subject = encodeURIComponent(`STAR practice: ${data.title || "Interview story"}`);
  const answerText = practiceAnswer.value.trim();
  const body = encodeURIComponent(`Hi,

I'm sharing a STAR practice answer for feedback.

Practice question:
${getSelectedPracticeQuestion()}

Practice answer or transcript:
${answerText || "[I will share this live or attach a recording.]"}

Natural spoken version:
${outputIds.naturalText.textContent || buildNaturalSpoken(data)}

Full STAR story:
${outputIds.fullStarText.textContent || buildFullStar(data)}

Note: If I recorded audio or video, I will attach the downloaded recording to this email.

Thanks!`);
  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${subject}&body=${body}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generateStory();
});

topGenerateButton.addEventListener("click", generateStory);

pageTabs.forEach((tab) => {
  tab.addEventListener("click", () => showPage(tab.dataset.page));
});

document.querySelectorAll("[data-page-link]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.pageLink));
});

clearButton.addEventListener("click", () => {
  form.reset();
  Object.values(outputIds).forEach((element) => {
    element.textContent = starterText;
  });
  missingInfo.classList.add("hidden");
  updateChecklist(getData());
  updateSuggestions(getData());
  updateStrength(getData());
});

resumeFile.addEventListener("change", () => loadTextFile(resumeFile, fields.resumeContext));
jobFile.addEventListener("change", () => loadTextFile(jobFile, fields.jobContext));

document.querySelectorAll("input, textarea, select").forEach((field) => {
  field.addEventListener("input", () => {
    const data = getData();
    updateChecklist(data);
    updateSuggestions(data);
    updateStrength(data);
  });
});

document.querySelectorAll("#impactOptions input").forEach((field) => {
  field.addEventListener("change", () => {
    const data = getData();
    updateChecklist(data);
    updateSuggestions(data);
    updateStrength(data);
  });
});

fields.storyType.addEventListener("change", updatePracticeQuestionFromStoryType);
practiceQuestion.addEventListener("change", () => {
  if (practiceQuestion.value === "custom") {
    customPracticeQuestion.focus();
  }
  updateCurrentPracticeQuestion();
});
practiceAnswer.addEventListener("input", analyzePracticeAnswer);
customPracticeQuestion.addEventListener("input", () => {
  updateCurrentPracticeQuestion();
  analyzePracticeAnswer();
});

document.querySelectorAll("[data-starter]").forEach((button) => {
  button.addEventListener("click", () => applyStarter(button.dataset.starter));
});

startRecordingButton.addEventListener("click", startRecording);
stopRecordingButton.addEventListener("click", stopRecording);
emailPracticeButton.addEventListener("click", createEmailDraft);
copyAllButton.addEventListener("click", async () => {
  await copyText(buildAllOutputsText());
  showToast("All answers copied");
});
downloadStoryButton.addEventListener("click", downloadStoryText);
saveAnswerButton.addEventListener("click", saveCurrentAnswer);
copyCollectionButton.addEventListener("click", async () => {
  await copyText(collectionText());
  showToast("Collection copied");
});
downloadCollectionButton.addEventListener("click", downloadCollection);
emailCollectionButton.addEventListener("click", emailCollection);
clearCollectionButton.addEventListener("click", () => {
  if (!loadCollection().length) {
    showToast("Collection is already empty");
    return;
  }
  saveCollection([]);
  showToast("Collection cleared");
});

collectionList.addEventListener("click", async (event) => {
  const copyId = event.target.dataset.copySaved;
  const removeId = event.target.dataset.removeSaved;
  const collection = loadCollection();

  if (copyId) {
    const item = collection.find((saved) => saved.id === copyId);
    if (item) {
      await copyText(item.text);
      showToast("Saved answer copied");
    }
  }

  if (removeId) {
    saveCollection(collection.filter((saved) => saved.id !== removeId));
    showToast("Saved answer removed");
  }
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".output-card").forEach((card) => card.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.target}`).classList.add("active");
  });
});

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.querySelector(`#${button.dataset.copy}`);
    await copyText(target.textContent);
    showToast("Copied");
  });
});

updateChecklist(getData());
updateSuggestions(getData());
updateStrength(getData());
updatePracticeQuestionFromStoryType();
renderCollection();
analyzePracticeAnswer();
updateCurrentPracticeQuestion();
