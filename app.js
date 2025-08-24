const express = require('express');
const http = require('http');
const socket = require('socket.io');
const path = require('path');
const { Chess } = require('chess.js');

const app = express();
const server = http.createServer(app);
const io = socket(server)

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')))

app.get('/', (req, res) => {
    res.render('index');
});

const chess = new Chess();
let players = {};
let currentTurn = 'w';

io.on('connection', (socket) => {
    console.log('New user connected');

    if(!players.white){
        players.white = socket.id;
        socket.emit('role', 'w');
    }else if(!players.black){
        players.black = socket.id;
        socket.emit('role', 'b');
    }else{
        socket.emit('role', 'spectator');
    }

    socket.on('move', (data) => {
        try {
            if(chess.turn() === 'w' && players.white !== socket.id) return;
            if(chess.turn() === 'b' && players.black !== socket.id) return;
            const move = chess.move(data);
            if(move){
                currentTurn = chess.turn();
                io.emit('move', move)
                io.emit('board', chess.fen());
            }else{
                socket.emit('error', 'Invalid move');
            }
        } catch (error) {
            socket.emit('error', 'Invalid move');
        }
    });

    socket.on('disconnect', () => {
        if(players.white === socket.id){
            delete players.white
        }else if(players.black === socket.id){
            delete players.black
        }
    });
});

server.listen(3000, () => {
    console.log('Server is running on port 3000');
})