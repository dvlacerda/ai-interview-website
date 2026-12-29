const $ = (id) => document.getElementById(id);
let interview; // questions and answers so far
let busy = false;

function addCard(title, kind) {
  const card = document.createElement("article");
  card.className = kind;
  const heading = document.createElement("h2");
  heading.textContent = title;
  card.append(heading);
  $("log").append(card);
  return card;
}

// Shows model text safely: headings, bullets and paragraphs only, never raw HTML.
function addText(card, text) {
  let list;
  for (const raw of text.split("\n")) {
    const line = raw.trim().replaceAll("**", "");
    if (!line) continue;
    const bullet = line.match(/^[-*•]\s+(.*)/);
    const heading = line.match(/^#+\s*(.*)/);
    const element = document.createElement(bullet ? "li" : heading ? "h3" : "p");
    element.textContent = bullet?.[1] ?? heading?.[1] ?? line;
    if (bullet) {
      if (!list) card.append((list = document.createElement("ul")));
      list.append(element);
    } else {
      list = null;
      card.append(element);
    }
  }
}

async function callServer(step, message) {
  busy = true;
  $("status").textContent = message;
  document.querySelectorAll("button").forEach((b) => (b.disabled = true));
  try {
    const response = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step, ...interview }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    $("status").textContent = "";
    return data;
  } catch (error) {
    $("status").textContent = error instanceof SyntaxError || error instanceof TypeError
      ? "No connection to the server. Please try again."
      : error.message;
  } finally {
    busy = false;
    document.querySelectorAll("button").forEach((b) => (b.disabled = false));
  }
}

function showQuestion(number, text) {
  addText(addCard(`Question ${number} of 2`, "question"), text);
  $("form").hidden = false;
  $("answer").value = "";
  $("answer").focus();
}

async function start() {
  if (busy) return;
  interview = { started: new Date().toISOString() };
  $("log").replaceChildren();
  $("end").hidden = true;
  $("start").hidden = false;
  const data = await callServer("question1", "Preparing the first question…");
  if (!data) return;
  $("start").hidden = true;
  interview.topics = data.topics;
  interview.q1 = data.text;
  showQuestion(1, data.text);
}

async function sendAnswer(event) {
  event.preventDefault();
  const answer = $("answer").value.trim();
  if (busy || !answer) return;

  const number = interview.q2 ? 2 : 1;
  interview[`a${number}`] = answer;
  const data = number === 1
    ? await callServer("question2", "Preparing the second question…")
    : await callServer("feedback", "Writing your feedback…");
  if (!data) return; // the answer stays in the box, so it can be sent again

  addCard("Your answer", "answer").append(answer);
  if (number === 1) {
    interview.q2 = data.text;
    showQuestion(2, data.text);
    return;
  }
  interview.feedback = data.text;
  interview.sources = data.sources;
  interview.model = data.model;
  $("form").hidden = true;
  const card = addCard("Feedback", "feedback");
  addText(card, data.text);
  const links = document.createElement("p");
  links.append("Sources: ");
  data.sources.forEach(({ source, url }, i) => {
    const link = document.createElement("a");
    Object.assign(link, { href: url, textContent: source, target: "_blank", rel: "noopener" });
    links.append(i ? " · " : "", link);
  });
  card.append(links);
  $("end").hidden = false;
}

function download() {
  const { started, model, q1, a1, q2, a2, feedback, sources } = interview;
  const text = [
    "# Interview transcript (website version)",
    `Started: ${new Date(started).toLocaleString("en-GB")}\nModel: ${model}`,
    `## Question 1\n${q1}`, `## Answer 1\n${a1}`,
    `## Question 2\n${q2}`, `## Answer 2\n${a2}`,
    `# Feedback\n${feedback}`,
    `Sources:\n${sources.map((s) => `- [${s.source}](${s.url})`).join("\n")}`,
  ].join("\n\n") + "\n";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  link.download = `website-interview-${started.slice(0, 16).replace(/[:T]/g, "-")}.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

$("start").onclick = start;
$("again").onclick = start;
$("form").onsubmit = sendAnswer;
$("download").onclick = download;
