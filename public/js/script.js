let player = [];
let chatData = [];
let loginID;
let loginUsername;
const socket = io.connect('http://vesta.cse.lehigh.edu:3000');
// Function to display the fruit grid on the canvas
function displayGrid(grid) {
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cellWidth = canvas.width / 10;
    const cellHeight = canvas.height / 8;

    // Draw the grid
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            const x = col * cellWidth;
            const y = row * cellHeight;
            const fruitIndex = grid[row][col];
            const fruitImage = images[fruitIndex - 1];
            if (fruitImage) {
                ctx.drawImage(fruitImage, x, y, cellWidth, cellHeight);
            } else {
                console.error(`Image not found for fruitIndex: ${fruitIndex}`);
            }
        }
    }
    console.log('updated successfuully');
}

// Function to handle the drag and drop functionality
function handleDragAndDrop() {
    const canvas = document.getElementById('canvas');
    let dragging = false;
    let startX, startY, startCol, startRow;

    canvas.addEventListener('mousedown', (e) => {
        // Get the starting position of the mouse
        startX = e.offsetX;
        startY = e.offsetY;
        // Calculate the column and row where dragging starts
        startCol = Math.floor(startX / (canvas.width / 10));
        startRow = Math.floor(startY / (canvas.height / 8));

        dragging = true;
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        // Get current mouse position
        const mouseX = e.offsetX;
        const mouseY = e.offsetY;
        const col = Math.floor(mouseX / (canvas.width / 10));
        const row = Math.floor(mouseY / (canvas.height / 8));

        if (col !== startCol || row !== startRow) {
            const temp = grid1[row][col];
            grid1[row][col] = grid1[startRow][startCol];
            grid1[startRow][startCol] = temp;
            // Send imageswap event to the server
            socket.emit('imageswap', {
                id: loginID,
                image1Col: startCol,
                image1Row: startRow,
                image2Col: col,
                image2Row: row
            });
            displayGrid(grid1);
            startX = mouseX;
            startY = mouseY;
            startCol = col;
            startRow = row;

        }

        console.log('imageswap sent');
    });

    canvas.addEventListener('mouseup', () => {
        dragging = false;
    });
}

// Function to display player list in the leaderboard
function displayPlayerList(plist) {
    const leaderboardBody = document.getElementById('leaderboard-body');
    leaderboardBody.innerHTML = '';
    plist.forEach((player) => {
        const row = document.createElement('tr');
        row.innerHTML = `<td>${player.name}</td><td>${player.score}</td>`;
        leaderboardBody.appendChild(row);
    });
}

// Event listener for login button click
document.getElementById('login-button').addEventListener('click', function () {
    const usernameInput = document.getElementById('username-input');
    const username = usernameInput.value.trim();

    // Send login information to the server
    socket.emit('login', username
    );
    usernameInput.value = '';
});

// Event listener for send button click
document.getElementById('send-button').addEventListener('click', function () {
    const messageInput = document.getElementById('message-input');
    const message = messageInput.value.trim();

    // Send chat message to the server
    socket.emit('chatsend', {
        id: loginID,
        message: message
    });

    messageInput.value = '';
});
// Event listener for login response
socket.on('loginresponse', function (data) {
    // Save id and filtered username
    loginID = data.id;
    loginUsername = data.filteredUsername;
    console.log('Login successful. ID:', loginID, 'Filtered Username:', loginUsername);
});

// Event listener for receiving chat messages
socket.on('chatbroadcast', function (data) {
    // Push the chat message data to the chatData array
    chatData.push({ message: data });

    // Update the chat messages list
    updateChatMessages();
});

// Update the chat messages list
function updateChatMessages() {
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.innerHTML = '';
    // Loop through chatData and append messages to the chat messages list
    chatData.forEach(function (data) {
        const messageElement = document.createElement('div');
        messageElement.textContent = data.message;
        chatMessages.appendChild(messageElement);
    });
}

// Event listener for receiving updated grid
socket.on('gridupdate', function (grid) {
    // Call displayGrid function to update the fruit grid
    console.log('gripupdate');
    grid1 = grid;
    displayGrid(grid);
});

// Event listener for receiving updated player list
socket.on('playerslistupdate', function (players) {
    // Call displayPlayerList function to update the player list
    displayPlayerList(players);
});

grid1 = [
    [1, 2, 3, 4, 5, 6, 7, 1, 2, 3],
    [4, 5, 6, 7, 1, 2, 3, 4, 5, 6],
    [7, 1, 2, 3, 4, 5, 6, 7, 1, 2],
    [3, 4, 5, 6, 7, 1, 2, 3, 4, 5],
    [6, 7, 1, 2, 3, 4, 5, 6, 7, 1],
    [2, 3, 4, 5, 6, 7, 1, 2, 3, 4],
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7],
    [1, 2, 3, 4, 5, 6, 7, 1, 2, 3]
];

// Sample player list
/*const playerList = [
    { name: 'Player 1', score: 100 },
    { name: 'Player 2', score: 90 },
    { name: 'Player 3', score: 80 },
    { name: 'Player 4', score: 70 }
];*/

// Preload all the images
const images = [];
const imagePaths = [

    "../images/appleGreen.png",
    "../images/appleRed.png",

    "../images/cherry.png",

    "../images/grape.png",

    "../images/orange.png",

    "../images/strawberry.png",

    "../images/watermelon.png",

    // Add more image paths here
];

const loadImages = imagePaths.map((path) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = path;
        img.onload = () => {
            images.push(img);
            resolve();
        };
        img.onerror = () => {
            reject(new Error(`Failed to load image ${path}`));
        };
    });
});

Promise.all(loadImages)
    .then(() => {
        console.log("All images loaded successfully");

        handleDragAndDrop();

    })
    .catch((error) => {
        console.error("Error loading images:", error);
    });
