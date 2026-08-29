// Banque de questions : elle est melangee, puis 15 questions sont tirees a chaque partie.
const questionBank = [
	{ topic: "Web", question: "Quel est le type d'un fichier JavaScript ?", answers: [".ts", ".jsx", ".js", ".j"], correct: 2 },
	{ topic: "Web", question: "Quelle methode selectionne un element avec son identifiant ?", answers: ["querySelectorAll()", "getElementById()", "getElementsByClassName()", "findElement()"], correct: 1 },
	{ topic: "Web", question: "Quelle valeur indique qu'une fonction ne renvoie rien ?", answers: ["empty", "null", "undefined", "void"], correct: 2 },
	{ topic: "Web", question: "Quel mot-cle declare une constante ?", answers: ["let", "constant", "const", "static"], correct: 2 },
	{ topic: "Web", question: "Quel evenement se declenche lors d'un clic ?", answers: ["onpress", "click", "change", "submit"], correct: 1 },
	{ topic: "Web", question: "Quelle syntaxe cree une fonction flechee ?", answers: ["function => ()", "() => {}", "func() -> {}", "arrow () {}"], correct: 1 },
	{ topic: "Web", question: "Quel format est couramment utilise pour echanger des donnees ?", answers: ["JSON", "JPEG", "JSX", "JSDoc"], correct: 0 },
	{ topic: "Web", question: "Quelle methode transforme une chaine en entier ?", answers: ["toInteger()", "Number.parseInt()", "parseString()", "Integer()"], correct: 1 },
	{ topic: "Heritage", question: "Quel mot-cle permet a une classe d'heriter ?", answers: ["inherits", "extends", "implements", "super"], correct: 1 },
	{ topic: "Heritage", question: "Quelle instruction appelle le constructeur parent ?", answers: ["parent()", "base()", "super()", "extends()"], correct: 2 },
	{ topic: "Heritage", question: "Comment appelle-t-on la classe dont on herite ?", answers: ["Classe enfant", "Classe soeur", "Classe parente", "Classe statique"], correct: 2 },
	{ topic: "Heritage", question: "Quel mecanisme permet de redefinir une methode heritee ?", answers: ["La surcharge", "La substitution", "Le remplacement", "Le masquage"], correct: 1 },
	{ topic: "Heritage", question: "Que contient le prototype d'un objet JavaScript ?", answers: ["Ses donnees JSON", "Des proprietes et methodes partagees", "Son HTML", "Uniquement son constructeur"], correct: 1 },
	{ topic: "Heritage", question: "Quelle classe herite correctement de Animal ?", answers: ["class Dog : Animal", "class Dog extends Animal", "class Dog -> Animal", "class Dog inherits Animal"], correct: 1 },
	{ topic: "Heritage", question: "Quel mot-cle designe l'instance courante ?", answers: ["self", "current", "this", "object"], correct: 2 },
	{ topic: "Web", question: "Quelle methode ajoute un element a la fin d'un tableau ?", answers: ["push()", "add()", "append()", "insert()"], correct: 0 },
	{ topic: "Web", question: "Quel operateur teste valeur et type ?", answers: ["==", "=", "===", "!=="], correct: 2 },
	{ topic: "Heritage", question: "Un objet peut-il heriter de plusieurs classes en JavaScript ?", answers: ["Oui directement", "Non directement", "Seulement avec var", "Seulement dans le DOM"], correct: 1 }
];

const totalQuestions = 15;
const timeLimit = 30; // secondes
let state = { questions: [], current: 0, score: 0, seconds: timeLimit, timer: null, name: "", email: "", responses: [] };
const $ = (selector) => document.querySelector(selector);

// Melange Fisher-Yates : chaque partie propose un ordre different et uniforme.
function shuffle(items) {
	const copy = [...items];
	for (let index = copy.length - 1; index > 0; index -= 1) {
		const randomIndex = Math.floor(Math.random() * (index + 1));
		[copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
	}
	return copy;
}

function showScreen(screenId) {
	document.querySelectorAll(".screen").forEach((screen) => screen.classList.add("hidden"));
	$(screenId).classList.remove("hidden");
}

function displayQuestion() {
	const currentQuestion = state.questions[state.current];
	$("#question-title").textContent = currentQuestion.question;
	$("#question-number").textContent = `Question ${state.current + 1}/${totalQuestions}`;
	// La barre represente le temps du tour actuel, pas le nombre de questions deja vues.
	$("#progress-value").style.width = "100%";
	$("#time-left").textContent = state.seconds;
	$("#next-button").classList.remove("ready");
	$("#answers-form").innerHTML = currentQuestion.answers.map((answer, index) => `
		<label class="answer">
			<input type="radio" name="answer" value="${index}">
			<span>${answer}</span>
		</label>`).join("");
	document.querySelectorAll(".answer input").forEach((input) => input.addEventListener("change", selectAnswer));
}

function selectAnswer(event) {
	document.querySelectorAll(".answer").forEach((answer) => answer.classList.remove("selected"));
	event.target.closest(".answer").classList.add("selected");
	$("#next-button").classList.add("ready");
}

function startTimer() {
	clearInterval(state.timer);
	state.seconds = timeLimit;
	$("#progress-value").style.width = "100%";
	state.timer = setInterval(() => {
		state.seconds -= 1;
		$("#time-left").textContent = state.seconds;
		// A 30 secondes, la barre est pleine. A 0 seconde, elle est vide.
		$("#progress-value").style.width = `${(state.seconds / timeLimit) * 100}%`;
		if (state.seconds <= 0) nextQuestion();
	}, 1000);
}

function nextQuestion(event) {
	if (event) event.preventDefault();
	const selected = document.querySelector("input[name='answer']:checked");
	const selectedIndex = selected ? Number(selected.value) : null;
	const currentQuestion = state.questions[state.current];
	// On conserve aussi les absences de reponse : elles doivent apparaitre dans le corrigé final.
	state.responses.push({ question: currentQuestion, selectedIndex });
	if (selectedIndex === currentQuestion.correct) state.score += 1;
	if (state.current === totalQuestions - 1) return showResult();
	state.current += 1;
	displayQuestion();
	startTimer();
}

function showResult() {
	clearInterval(state.timer);
	const passed = state.score >= 8;
	$("#result-name").textContent = state.name;
	$("#result-email").textContent = state.email;
	$("#score").textContent = `${state.score}/${totalQuestions}`;
	$("#result-symbol").className = `result-symbol ${passed ? "success" : "failure"}`;
	$("#feedback-list").innerHTML = state.responses.map((response, index) => {
		const isCorrect = response.selectedIndex === response.question.correct;
		const given = response.selectedIndex === null ? "Aucune réponse" : response.question.answers[response.selectedIndex];
		const expected = response.question.answers[response.question.correct];
		return `<article class="feedback-item ${isCorrect ? "correct" : ""}">
			<strong>${index + 1}. ${response.question.question}</strong>
			<span class="given">Votre réponse : ${given}</span>
			<span class="expected">Bonne réponse : ${expected}</span>
		</article>`;
	}).join("");
	showScreen("#result-screen");
}

function validateStartForm() {
	const name = $("#name");
	const emailField = $("#email");
	const email = emailField.value.trim();
	const validName = name.value.trim().length >= 2;
	let message = "";
	// Premier cas : si la personne n'ecrit rien, l'adresse est forcement invalide.
	if (!email) {
		message = "Veuillez renseigner un email avant de commencer le Quiz.";
	// Deuxieme cas : on exige une chaine avant le symbole arobase, puis exactement @gmail.com.
	} else if (!/^[^\s@]+@gmail\.com$/.test(email)) {
		message = "Veuillez utiliser une adresse qui se termine par @gmail.com.";
	}
	// Si message est vide, cela veut dire qu'aucun des deux problemes n'a ete trouve.
	const validEmail = !message;
	name.classList.toggle("invalid", !validName);
	emailField.classList.toggle("invalid", !validEmail);
	$("#name-error").textContent = validName ? "" : "Veuillez renseigner votre nom avant de commencer le Quiz.";
	$("#email-error").textContent = message;
	return validName && validEmail;
}

$("#start-form").addEventListener("submit", (event) => {
	event.preventDefault();
	if (!validateStartForm()) return;
	state = { ...state, questions: shuffle(questionBank).slice(0, totalQuestions), current: 0, score: 0, responses: [], name: $("#name").value.trim(), email: $("#email").value.trim() };
	showScreen("#quiz-screen");
	displayQuestion();
	startTimer();
});

$("#answers-form").addEventListener("submit", nextQuestion);
$("#quit-button").addEventListener("click", () => { clearInterval(state.timer); showScreen("#intro-screen"); });
$("#home-button").addEventListener("click", () => showScreen("#intro-screen"));
