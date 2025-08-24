const socket = io();
const chess = new Chess();
const boardElement = document.getElementById('chessboard');

let draggedPiece = null;
let sourceSquare = null;
let role = null;

const renderBoard = () => {
    const board = chess.board()
    boardElement.innerHTML = ""
    board?.forEach((row, r_index) => {
        row?.forEach((square, s_index) => {
            const squareElement = document.createElement('div')
            squareElement.classList.add("square",
                (r_index + s_index) % 2 === 0 ? "light" : "dark"
            )

            squareElement.dataset.row = r_index
            squareElement.dataset.col = s_index

            if (square) {
                const pieceElement = document.createElement('div')
                pieceElement.classList.add("piece",
                    square.color === 'w' ? 'white' : 'black'
                )
                pieceElement.innerText = getPieceUnicode(square)
                pieceElement.draggable = role === square.color

                pieceElement.addEventListener('dragstart', (e) => {
                    if (pieceElement.draggable) {
                        draggedPiece = pieceElement
                        sourceSquare = { row: r_index, col: s_index }
                        e.dataTransfer.setData('text/plain', '')
                    }
                })

                pieceElement.addEventListener('dragend', () => {
                    draggedPiece = null
                    sourceSquare = null
                })

                squareElement.appendChild(pieceElement)
            }

            squareElement.addEventListener('dragover', (e) => {
                e.preventDefault();
            });


            squareElement.addEventListener('drop', (e) => {
                if (draggedPiece) {
                    let targetSquare = {
                        row: parseInt(squareElement.dataset.row),
                        col: parseInt(squareElement.dataset.col)
                    }
                    handleMove(sourceSquare, targetSquare)
                }
            })
            boardElement.appendChild(squareElement)
        })
    })

    if(role === 'b'){
        boardElement.classList.add('flipped')
    }else{
        boardElement.classList.remove('flipped')
    }
}

const handleMove = (source, target) => {
    let move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: 'q'
    }
    socket.emit('move', move)
}

const getPieceUnicode = (piece) => {
    if (!piece) return ''; // empty square

    const unicodes = {
        k: '♔', 
        q: '♕',
        b: '♗',
        r: '♖',
        n: '♘',
        p: '♙',
    };

    return unicodes[piece.type];
};

socket.on('role', (role_value) => {
    role = role_value === 'spectator' ? null : role_value
    renderBoard()
})

socket.on('board', (fen_value) => {
    chess.load(fen_value);
    renderBoard()
})

socket.on('move', (move_value) => {
    chess.move(move_value)
    renderBoard()
})

renderBoard()