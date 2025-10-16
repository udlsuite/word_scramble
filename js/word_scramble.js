// The correct word that the user has to guess
const words = ["CHOICE", "ACCESS", "MOTIVATE", "SCAFFOLD", "INCLUDE", "EQUITY", "FLEXIBLE", "BARRIER"];
const questions = [
  "Providing learners options as to how they engage or show what they know.",
  "Ensuring learners can understand and/or use learning materials, activities and/or environments through multiple means of engagement, representation, and expression.",
  "Sparking and sustaining learner interest through varied means of engagement, representation and expression.",
  "Providing temporary support or structure to help learners access content or complete a task, which is gradually removed as they build independence and competence.",
  "Ensuring all learners are welcomed, respected and able to participate.",
  "Providing fair access to learning by addressing diverse learner needs and removing barriers.",
  "Adjusting or adapting learning materials, approaches, activities, and/or environments to suit learner needs and preferences.",
  "An obstacle that prevents access, engagement or success in learning."
]
const hints = [
  "It starts with a C",
  "It starts with an A",
  "It starts with an M",
  "It starts with an S",
  "It starts with an I",
  "It starts with an E",
  "It starts with an F",
  "It starts with a B"
];

const question = document.querySelector(".question p");
const message = document.getElementById("message"); // Reference to the message display element
const nextBtn = document.getElementById("next_button"); // Reference to the next button
const container = document.getElementById("scrambledWord");
const letters = document.querySelectorAll(".letter");
const showAnswerBtn = document.getElementById("showAnswer_button");

// Track which word we're currently on
let currentWordIndex = 0;

// Store true/false for each letter
let fixedLetters = [];

// Initialise the fixedLetters array to all false for the length of the first word
fixedLetters = new Array(words[currentWordIndex].length).fill(false);

// Track incorrect attempts for current word
let incorrectGuesses = 0;

// Shuffle the word randomly to create a scrambled version
let scrambled = words[currentWordIndex].split('').sort(() => Math.random() - 0.5);

// Stores the index of the currently selected letter (for swapping)
let selectedIndex = null;

// Remembers which letter was last focused to restore it after re-rendering
let lastFocusedIndex = 0;

// Function to render the scrambled letters in the UI
function renderLetters() {
  container.innerHTML = "";

  scrambled.forEach((letter, index) => {
    const span = document.createElement("span");
    span.classList.add("letter");
    span.textContent = letter;
    span.dataset.index = index;

    // Only make unfixed letters focusable
    if (!fixedLetters[index]) {
      span.setAttribute("tabindex", 0);
    } else {
      span.setAttribute("tabindex", -1);
    }

    span.setAttribute("draggable", !fixedLetters[index]); // Disable dragging if locked

    if (fixedLetters[index]) {
      span.style.backgroundColor = "#C8E6C9"; // Green for locked
      span.style.color = "#000";
      span.style.cursor = "default";
    } else {
      span.style.backgroundColor = "lightgray"; // normal background
      span.style.color = "#862275";
      // Attach event listeners only if not locked
      span.addEventListener("keydown", handleKeyDown);
      span.addEventListener("click", handleClick);
      span.addEventListener("dragstart", handleDragStart);
      span.addEventListener("dragover", handleDragOver);
      span.addEventListener("drop", handleDrop);
    }

    container.appendChild(span);
  });

  // Restore focus
  const lettersSpans = document.querySelectorAll(".letter");
  if (lettersSpans[lastFocusedIndex]) {
    lettersSpans[lastFocusedIndex].focus();
  }
}

// Handles clicking on a letter to select and swap it
function handleClick(event) {
    const clickedIndex = parseInt(event.target.dataset.index);
    if (fixedLetters[clickedIndex]) return; // Ignore fixed letters

    if (selectedIndex === null) {
        // First selection
        selectedIndex = clickedIndex;
        highlightSelected(clickedIndex);
    } else {
        // Second selection, perform swap
        swapAndRender(selectedIndex, clickedIndex);
        selectedIndex = null; // Reset selection
    }
}

// Handles keyboard navigation and swapping
function handleKeyDown(event) {
  const currentIndex = parseInt(event.target.dataset.index);
  if (fixedLetters[currentIndex]) return; // Ignore fixed letters
  lastFocusedIndex = currentIndex; // Save focus position

    if (event.key === "ArrowRight") {
    event.preventDefault();
    let nextIndex = currentIndex + 1;
    // Skip over locked letters
    while (nextIndex < scrambled.length && fixedLetters[nextIndex]) {
      nextIndex++;
    }
    if (nextIndex < scrambled.length) {
      document.querySelector(`[data-index='${nextIndex}']`).focus();
    }
  }
  else if (event.key === "ArrowLeft") {
    event.preventDefault();
    let prevIndex = currentIndex - 1;
    // Skip over locked letters
    while (prevIndex >= 0 && fixedLetters[prevIndex]) {
      prevIndex--;
    }
    if (prevIndex >= 0) {
      document.querySelector(`[data-index='${prevIndex}']`).focus();
    }
  }

  else if (event.key === "Enter" || event.key === " ") {
      // Space or Enter to select/swap
      event.preventDefault();
      if (selectedIndex === null) {
          selectedIndex = currentIndex;
          highlightSelected(currentIndex);
      } else {
          swapAndRender(selectedIndex, currentIndex);
          selectedIndex = null;
      }
  }
}

// Highlights the selected letter (for swapping)
function highlightSelected(index) {
  const all = document.querySelectorAll('.letter');
  all.forEach(span => span.style.backgroundColor = "lightgray"); // Reset all
  if (all[index]) {
      all[index].style.backgroundColor = "#EFD8EC"; // Highlight selected
        all[index].style.color = "#862275"; // Highlight selected
  }
}

// Swaps two letters and re-renders the updated list
function swapAndRender(index1, index2) {

  [scrambled[index1], scrambled[index2]] = [scrambled[index2], scrambled[index1]];

  // Lock letters that are now in the correct position
  scrambled.forEach((letter, i) => {
    if (letter === words[currentWordIndex][i]) {
      fixedLetters[i] = true; // lock this letter
    } else {
      fixedLetters[i] = false; // unlock if moved away
    }
  });

  lastFocusedIndex = index2;
  renderLetters(); // re-render to reflect locked letters
}

// Drag-and-drop handlers
function handleDragStart(event) {
  event.dataTransfer.setData("text/plain", event.target.dataset.index);
}

function handleDragOver(event) {
  event.preventDefault(); // Required to allow drop
}

function handleDrop(event) {
  event.preventDefault();
  const draggedIndex = parseInt(event.dataTransfer.getData("text/plain"));
  const droppedIndex = parseInt(event.target.dataset.index);
  swapAndRender(draggedIndex, droppedIndex);
}

// Checks if the user's arrangement is correct
function checkWord() {
  const result = scrambled.join('');

  if (result === words[currentWordIndex]) {
    message.style.display = "block";
    message.textContent = "Correct! You got it!";
    message.style.color = "#862275";

    // Lock all letters in place
    fixedLetters = new Array(words[currentWordIndex].length).fill(true);

    // Reset incorrect guesses
    incorrectGuesses = 0;

    // Hide Show Answer button again (in case it was shown before)
    showAnswerBtn.style.display = "none";
  } else {
    incorrectGuesses++;

    message.style.display = "block";
    message.textContent = "Try again! Hint: " + hints[currentWordIndex];
    message.style.color = "#862275";

    // Show the 'Show Answer' button after 2 wrong attempts
    if (incorrectGuesses >= 2) {
      document.getElementById("showAnswer_button").style.display = "inline-block";
    }
  }

  // Always keep the Next button enabled and visible unless it's the last word
  if (currentWordIndex === words.length - 1) {
    nextBtn.disabled = true;
    nextBtn.style.opacity = "0.6";
    nextBtn.style.pointerEvents = "none";
  } else {
    nextBtn.disabled = false;
    nextBtn.style.display = "inline-block";
  }
}

function showAnswer() {
  message.style.display = "block";
  message.textContent = "Answer: " + words[currentWordIndex];
  message.style.color = "#862275";
}


// Advances to the next word in the list
function goToNextWord() {
  message.style.display = "none";
  currentWordIndex++; // Move to the next word in the list

  if (currentWordIndex < words.length) {
      // If there are still words left to solve
      scrambled = words[currentWordIndex]
        .split('')
        .sort(() => Math.random() - 0.5); // Shuffle the next word

      // Reset fixed letters for new word
      fixedLetters = new Array(words[currentWordIndex].length).fill(false);

      // Clear any previous message
      document.getElementById("message").textContent = "";

      // Reset incorrect guesses
      incorrectGuesses = 0;

      // Hide Show Answer button again for the new word
      showAnswerBtn.style.display = "none";

      // Render the new scrambled word
      renderLetters();

      // Trigger fade-in animation for the new word
      triggerFadeInAnimation();

      //set question to go with answer
      question.innerHTML = `<span>Clue:</span><br>${questions[currentWordIndex]}`;

    // Check if it is the last available word
    if (currentWordIndex === words.length - 1) {
      nextBtn.disabled = true;
    } else {
      nextBtn.disabled = false;
      nextBtn.style.opacity = "1";
    }
  }
}

//function to animate fade in of each word //IZ
function triggerFadeInAnimation() {
    container.classList.remove("fade-in");
    void container.offsetWidth; // force reflow/load of container to reanimate
    container.classList.add("fade-in");
}

// Initial rendering of letters on page load
renderLetters(); // Call to display the first scrambled word when the page loads
triggerFadeInAnimation();

question.innerHTML = `<span>Clue:</span><br>${questions[currentWordIndex]}`; //set inital question IZ