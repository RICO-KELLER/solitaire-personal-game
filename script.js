// Sweet Solitaire ♡

// Card suits and values
const suits = ["hearts", "diamonds", "clubs", "spades"];
const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

const suitSymbols = {
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
    spades: "♠"
};

// Game piles
let stock = [];
let waste = [];
let foundations = {};
let tableau = [];
let selected = null;
let moves = 0;

// Create a deck of 52 cards
function createDeck() {
    let deck = [];

    for (let suit of suits) {
        for (let i = 0; i < values.length; i++) {
            deck.push({
                suit: suit,
                value: values[i],
                number: i + 1,
                faceUp: false
            });
        }
    }

    return deck;
}

// Shuffle the deck
function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

// Start a new game
function newGame() {
    let deck = shuffleDeck(createDeck());

    stock = [];
    waste = [];
    foundations = {
        hearts: [],
        diamonds: [],
        clubs: [],
        spades: []
    };
    tableau = [];
    selected = null;
    moves = 0;

    // Deal cards into seven columns
    for (let i = 0; i < 7; i++) {
        let pile = [];

        for (let j = 0; j <= i; j++) {
            let card = deck.pop();
            card.faceUp = (j === i);
            pile.push(card);
        }

        tableau.push(pile);
    }

    stock = deck;

    renderGame();
}

// Check card color
function isRed(card) {
    return card.suit === "hearts" || card.suit === "diamonds";
}

// Get the selected cards
function getSelectedCards() {
    if (!selected) return [];

    if (selected.type === "tableau") {
        return tableau[selected.index].slice(selected.cardIndex);
    }

    if (selected.type === "waste") {
        return waste.length ? [waste[waste.length - 1]] : [];
    }

    if (selected.type === "foundation") {
        return foundations[selected.suit].length
            ? [foundations[selected.suit][foundations[selected.suit].length - 1]]
            : [];
    }

    return [];
}

// Remove selected cards from their pile
function removeSelectedCards() {
    if (!selected) return [];

    let cards = [];

    if (selected.type === "tableau") {
        cards = tableau[selected.index].splice(selected.cardIndex);

        let pile = tableau[selected.index];

        if (pile.length > 0) {
            pile[pile.length - 1].faceUp = true;
        }
    } else if (selected.type === "waste") {
        cards = [waste.pop()];
    } else if (selected.type === "foundation") {
        cards = [foundations[selected.suit].pop()];
    }

    selected = null;
    return cards;
}

// Check if a card can go onto a tableau pile
function canPlaceOnTableau(card, pile) {
    if (pile.length === 0) {
        return card.number === 13;
    }

    let topCard = pile[pile.length - 1];

    return (
        topCard.faceUp &&
        isRed(card) !== isRed(topCard) &&
        card.number === topCard.number - 1
    );
}

// Check if a card can go onto a foundation
function canPlaceOnFoundation(card, suit) {
    let pile = foundations[suit];

    if (card.suit !== suit) return false;

    if (pile.length === 0) {
        return card.number === 1;
    }

    return card.number === pile[pile.length - 1].number + 1;
}

// Move selected cards to a tableau column
function moveToTableau(index) {
    if (!selected) return false;

    let cards = getSelectedCards();

    if (cards.length === 0) return false;
    if (selected.type === "tableau" && selected.index === index) return false;

    if (!canPlaceOnTableau(cards[0], tableau[index])) {
        return false;
    }

    let movingCards = removeSelectedCards();
    tableau[index].push(...movingCards);
    moves++;

    return true;
}

// Move one selected card to a foundation
function moveToFoundation(suit) {
    if (!selected) return false;

    let cards = getSelectedCards();

    if (cards.length !== 1) return false;
    if (!canPlaceOnFoundation(cards[0], suit)) return false;

    let movingCards = removeSelectedCards();
    foundations[suit].push(movingCards[0]);
    moves++;

    return true;
}

// Draw a card from the stock
function drawCard() {
    if (stock.length > 0) {
        let card = stock.pop();
        card.faceUp = true;
        waste.push(card);
        moves++;
    } else if (waste.length > 0) {
        stock = waste.reverse();
        waste = [];
        stock.forEach(card => card.faceUp = false);
        moves++;
    }

    selected = null;
    renderGame();
}

// Make the HTML for a playing card
function cardHTML(card, type, index, cardIndex) {
    let color = isRed(card) ? "red" : "black";
    let symbol = suitSymbols[card.suit];

    let isSelected =
        selected &&
        selected.type === type &&
        selected.index === index &&
        selected.cardIndex === cardIndex;

    if (!card.faceUp) {
        return `
            <div class="playing-card face-down"
                 data-pile="${type}"
                 data-index="${index}"
                 data-card-index="${cardIndex}">
            </div>
        `;
    }

    return `
        <div class="playing-card ${color} ${isSelected ? "selected" : ""}"
             data-pile="${type}"
             data-index="${index}"
             data-card-index="${cardIndex}"
             data-suit="${card.suit}">
            <div class="card-corner">${card.value}${symbol}</div>
            <div class="card-center">${symbol}</div>
            <div class="card-bottom">${card.value}${symbol}</div>
        </div>
    `;
}

// Draw the game board
function renderGame() {
    const board = document.getElementById("game-board");

    let html = `
        <div class="game-controls">
            <span>♡ Moves: ${moves}</span>
            <button onclick="newGame()">New Game 🌷</button>
        </div>

        <div class="top-row">
            <div class="stock-area">
                <div class="pile-label">DRAW</div>
                <div class="card-pile stock" data-action="draw">
                    ${stock.length > 0 ? "🌸" : "↻"}
                </div>
            </div>

            <div class="stock-area">
                <div class="pile-label">WASTE</div>
                <div class="card-pile waste-pile">
                    ${waste.length > 0
                        ? cardHTML(waste[waste.length - 1], "waste", 0, 0)
                        : ""}
                </div>
            </div>

            <div class="foundation-area">
                ${suits.map(suit => `
                    <div class="foundation-slot"
                         data-pile="foundation"
                         data-suit="${suit}">
                        <span class="pile-label">${suitSymbols[suit]}</span>
                        ${foundations[suit].length > 0
                            ? cardHTML(foundations[suit][foundations[suit].length - 1], "foundation", 0, 0)
                            : suitSymbols[suit]}
                    </div>
                `).join("")}
            </div>
        </div>

        <div class="tableau">
            ${tableau.map((pile, index) => `
                <div class="tableau-column"
                     data-pile="tableau"
                     data-index="${index}">
                    ${pile.length === 0
                        ? `<div class="empty-slot">♡</div>`
                        : pile.map((card, cardIndex) => `
                            <div class="tableau-card"
                                 style="top: ${cardIndex * 29}px">
                                ${cardHTML(card, "tableau", index, cardIndex)}
                            </div>
                        `).join("")}
                </div>
            `).join("")}
        </div>

        <div class="game-message" id="game-message"></div>
    `;

    board.innerHTML = html;

    if (suits.every(suit => foundations[suit].length === 13)) {
        document.getElementById("game-message").textContent =
            "You Won! Congratulations! ♡";
    }
}

// Handle clicks on the game board
document.getElementById("game-board").addEventListener("click", function(event) {
    let target = event.target.closest(
        ".playing-card, .card-pile, .tableau-column, .foundation-slot"
    );

    if (!target) return;

    if (target.dataset.action === "draw") {
        drawCard();
        return;
    }

    let pileType = target.dataset.pile;

    if (pileType === "foundation") {
        let suit = target.dataset.suit;

        if (selected && moveToFoundation(suit)) {
            renderGame();
        } else if (!selected && foundations[suit].length > 0) {
            selected = {
                type: "foundation",
                suit: suit,
                index: 0,
                cardIndex: 0
            };
            renderGame();
        }

        return;
    }

    if (pileType === "tableau" && !target.classList.contains("playing-card")) {
        let index = Number(target.dataset.index);

        if (selected && moveToTableau(index)) {
            renderGame();
        }

        return;
    }

    if (pileType === "tableau" || pileType === "waste") {
        let index = Number(target.dataset.index);
        let cardIndex = Number(target.dataset.cardIndex);

        if (selected && moveToTableau(index)) {
            renderGame();
            return;
        }

        if (target.classList.contains("face-down")) return;

        selected = {
            type: pileType,
            index: index,
            cardIndex: cardIndex
        };

        renderGame();
    }
});

// Start the first game
newGame();