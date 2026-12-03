const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const errorCount = document.querySelector("#error-count");
const wpmDisplay = document.querySelector("#wpm");
const scoresList = document.querySelector("#scores");
const coutndownDisplay = document.querySelector("#countdown");
const originTextElement = document.querySelector("#origin-text p");
let currentOriginText = originText;

// At least five pargraphs that are in the typing testß
const paragraphs = [
    "My dog thinks every car ride ends at the park, so every trip to the vet comes as a terrible surprise.",
    "The clouds formed beautiful animals in the sky that eventually created a tornado to wreak havoc.",
    "My grandfather swears that the river once flowed uphill for an afternoon to visit a lonely pond.",
    "The farmer feeds the cows, pigs, chickens and goats at six o'clock every morning before his own breakfast.",
    "The urgent care center was flooded with patients after the news of a new deadly virus was made public.",
    "My dog thinks every car ride ends at the park, so every trip to the vet comes as a terrible surprise."
];

// Timer and countdown variables
let timerInterval;
let startTime;
let elapsedTime = 0;
let testStarted = false;
let countdownTimeout;
let totalErrors = 0;
let previousLength = 0;


// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time){

    return time < 10 ? "0" + time : time;
}


// Run a standard minute/second/hundredths timer:
function runTimer(){
    const currentTime = Date.now();
    elapsedTime = currentTime - startTime;

    const minutes = Math.floor(elapsedTime / 60000);
    const seconds = Math.floor((elapsedTime % 60000) / 1000);
    const hundredths = Math.floor((elapsedTime % 1000) / 10);

    theTimer.innerHTML = leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}


// Match the text entered with the provided text on the page:
function checkText(){
    updateErrorCount();
    const typedText = testArea.value;
    const characters = originTextElement.querySelectorAll("span");

    // Each character has its own span so that I can change the color seperately
    // Changing the color allows the user to see if they have typed corerctly or not
    characters.forEach((character, index) =>{
        if(typedText[index] === currentOriginText[index]){
            // If correct change to green
            character.classList.add("correct");
        }else{
            // If wrong return to default
            character.classList.remove("correct");
        }
    });

    const originalSubstring = currentOriginText.substring(0, typedText.length);

    if(typedText === ""){
        testWrapper.style.borderColor = "grey";
    }else if(typedText === currentOriginText){
        testWrapper.style.borderColor = "green";
        clearInterval(timerInterval);
        calculateWPM();
        saveScore();
    }else if(typedText === originalSubstring){
        testWrapper.style.borderColor = "blue";
    }else{
        testWrapper.style.borderColor = "red";
    }
}


// Counts the number of errors the user has
function updateErrorCount(){
    const typedText = testArea.value;

    if(typedText.length > previousLength){
        const lastCharacter = typedText.length - 1;

        if(typedText[lastCharacter] !== currentOriginText[lastCharacter]){
            totalErrors++;
        }
    }
    previousLength = typedText.length;
    errorCount.innerHTML = "Errors: " + totalErrors;
}


// Calculates and displays the user's words per minute.
function calculateWPM(){
    const totalCharacter = testArea.value.length;
    const toatlSeconds = elapsedTime/1000;

    const wpm = Math.round((totalCharacter / 5) / (toatlSeconds / 60));

    wpmDisplay.innerHTML = "WPM: " + wpm;
}


// Save score so that it stays after refreshing the page
function saveScore(){
    let scores = JSON.parse(localStorage.getItem("typingScores")) || [];

    scores.push({
        wpm: Math.round((testArea.value.length / 5) / ((elapsedTime / 1000) / 60))
    });

    scores.sort((a,b) => b.wpm - a.wpm);
    scores = scores.slice(0,3);

    localStorage.setItem("typingScores", JSON.stringify(scores));

    displayScores();
}


// Displays the saved top three scores on the page.
function displayScores(){
    const scores = JSON.parse(localStorage.getItem("typingScores")) || [];
    scoresList.innerHTML = "";

    scores.forEach((score) => {
        const listItem = document.createElement("li");
        listItem.textContent = score.wpm + " WPM";
        scoresList.appendChild(listItem);
    });
}


// Selects a random paragraph for the next typing test.
function selectRandomParagraphs(){
    const randomIndex = Math.floor(Math.random() * paragraphs.length);

    currentOriginText = paragraphs[randomIndex];
    originTextElement.textContent = currentOriginText;

    animateOriginText();
}


// Text Animation
function animateOriginText(){
    // Clears the paragragh before adding characters again
    originTextElement.innerHTML = "";

    // Goes through the paragraph one character at a time
    for(let i = 0; i < currentOriginText.length; i++){
        const span = document.createElement("span");

        // Puts the current character inside its own span
        span.textContent = currentOriginText[i];

        // Adds the span to the paragraph
        // This allows each character to have their own color depending if the user typed the correctly
        originTextElement.appendChild(span);
    }
}

// Countdown Start: setTimeout
function startCountdown(){
    // Clears the previous countdown so that multiple countdowns do not overlap
    clearTimeout(countdownTimeout);

    let count = 3;

    // Prevents typing until the countdown is finished
    testArea.disabled = true;
    coutndownDisplay.innerHTML = count;

    // setTimeout waits one second before changing the count from 3 to 2
    countdownTimeout = setTimeout(function(){
        count--;
        coutndownDisplay.innerHTML = count;

        // setTimeout waits another second before changing the count from 2 to 1
        countdownTimeout = setTimeout(function(){
            count--;
            coutndownDisplay.innerHTML = count;

            // After the final second, "Go!" is displayed and the user is allowed to start typing
            countdownTimeout = setTimeout(function(){
                coutndownDisplay.innerHTML = "Go!";
                testArea.disabled = false;
                testArea.focus(); // Puts cursor inside of test area so time isnt wasted selecting the test area
            }, 1000);
        }, 1000);
    }, 1000);
}


// Start the timer:
function startTimer(){
    startTime = Date.now() - elapsedTime;
    timerInterval = setInterval(runTimer, 10);
}


// Reset everything:
function resetTest(){
    clearInterval(timerInterval);
    clearTimeout(countdownTimeout);

    testArea.value = "";
    testArea.disabled = true;
    selectRandomParagraphs();

    elapsedTime = 0;
    startTime = null;

    theTimer.innerHTML = "00:00:00";
    testWrapper.style.borderColor = "grey";

    totalErrors = 0;
    previousLength = 0;
    errorCount.innerHTML = "Errors: 0";
    wpmDisplay.innerHTML = "WPM: 0";

    startCountdown();
}


// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", () => {
    if (!testStarted && testArea.value !== ""){
        startTimer();
        testStarted = true;
    }
    checkText();
});

resetButton.addEventListener("click", () => {
    resetTest();
    testStarted = false;
})

displayScores();
resetTest();
