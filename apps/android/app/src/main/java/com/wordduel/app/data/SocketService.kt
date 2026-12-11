package com.wordduel.app.data

import io.socket.client.IO
import io.socket.client.Socket
import org.json.JSONArray
import org.json.JSONObject
import java.net.URISyntaxException

interface SocketCallbacks {
    fun onConnected()
    fun onDisconnected()
    fun onRoomCreated(
        code: String,
        mode: GameMode,
        turnSeconds: Int,
        gameDuration: Int,
        sessionToken: String,
        playerId: String,
    )

    fun onGameStart(
        roomCode: String,
        players: List<PlayerPublic>,
        currentPlayer: String,
        mode: GameMode,
        turnSeconds: Int,
        turnEndsAt: Long?,
        gameDuration: Int,
        gameEndsAt: Long?,
        isSolo: Boolean,
        sessionToken: String?,
        myPlayerId: String?,
    )

    fun onGameSync(
        roomCode: String,
        phase: String,
        isSolo: Boolean,
        mode: GameMode,
        turnSeconds: Int,
        turnEndsAt: Long?,
        gameDuration: Int,
        gameEndsAt: Long?,
        players: List<PlayerPublic>,
        currentPlayer: String,
        lastWord: String,
        lastDefinition: String,
        expectedStart: String,
        wordLog: List<WordEntry>,
        round: Int,
        sessionToken: String,
        myPlayerId: String,
    )

    fun onWordAccepted(
        word: String,
        definition: String,
        pts: Int,
        playedBy: String,
        playerIndex: Int,
        scores: List<PlayerScore>,
        currentPlayer: String,
        expectedStart: String,
        turnEndsAt: Long?,
        gameEndsAt: Long?,
    )

    fun onWordDefinition(word: String, definition: String)

    fun onPenalty(
        penalisedPlayer: String,
        reason: String,
        scores: List<PlayerScore>,
        currentPlayer: String,
        lastWord: String,
        definition: String,
        expectedStart: String,
        turnEndsAt: Long?,
        gameEndsAt: Long?,
    )

    fun onWordError(message: String)
    fun onEndGameRequest(from: String)
    fun onEndGameDeclined(by: String)
    fun onRematchPending()
    fun onRematchRequested(from: String)
    fun onRematchDeclined(reason: String)
    fun onPlayerConnectionChanged(playerName: String, connected: Boolean, graceSeconds: Int)
    fun onGameOver(result: GameOverResult)
    fun onActionError(code: String, message: String)
}

class SocketService(private val callbacks: SocketCallbacks) {
    private var socket: Socket? = null

    fun connect(serverUrl: String) {
        disconnect()
        val cleanUrl = serverUrl.trim().trimEnd('/')
        val options = IO.Options.builder()
            .setTransports(arrayOf("websocket", "polling"))
            .setReconnection(true)
            .build()

        val client = try {
            IO.socket(cleanUrl, options)
        } catch (_: URISyntaxException) {
            callbacks.onActionError("VALIDATION_ERROR", "Invalid server URL")
            return
        }

        client.on(Socket.EVENT_CONNECT) {
            callbacks.onConnected()
        }

        client.on(Socket.EVENT_DISCONNECT) {
            callbacks.onDisconnected()
        }

        client.on("roomCreated") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onRoomCreated(
                code = data.optString("code"),
                mode = GameMode.fromApi(data.optString("mode")),
                turnSeconds = data.optInt("turnSeconds", 15),
                gameDuration = data.optInt("gameDuration", 0),
                sessionToken = data.optString("sessionToken"),
                playerId = data.optString("playerId"),
            )
        }

        client.on("gameStart") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onGameStart(
                roomCode = data.optString("roomCode"),
                players = parsePlayers(data.optJSONArray("players")),
                currentPlayer = data.optString("currentPlayer"),
                mode = GameMode.fromApi(data.optString("mode")),
                turnSeconds = data.optInt("turnSeconds", 15),
                turnEndsAt = data.optNullableLong("turnEndsAt"),
                gameDuration = data.optInt("gameDuration", 0),
                gameEndsAt = data.optNullableLong("gameEndsAt"),
                isSolo = data.optBoolean("isSolo", false),
                sessionToken = data.optNullableString("sessionToken"),
                myPlayerId = data.optNullableString("myPlayerId"),
            )
        }

        client.on("gameSync") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onGameSync(
                roomCode = data.optString("roomCode"),
                phase = data.optString("phase", "playing"),
                isSolo = data.optBoolean("isSolo", false),
                mode = GameMode.fromApi(data.optString("mode")),
                turnSeconds = data.optInt("turnSeconds", 15),
                turnEndsAt = data.optNullableLong("turnEndsAt"),
                gameDuration = data.optInt("gameDuration", 0),
                gameEndsAt = data.optNullableLong("gameEndsAt"),
                players = parsePlayers(data.optJSONArray("players")),
                currentPlayer = data.optString("currentPlayer"),
                lastWord = data.optNullableString("lastWord") ?: "",
                lastDefinition = data.optString("lastDefinition"),
                expectedStart = data.optNullableString("expectedStart") ?: "",
                wordLog = parseWordLog(data.optJSONArray("wordLog")),
                round = data.optInt("round", 1),
                sessionToken = data.optString("sessionToken"),
                myPlayerId = data.optString("myPlayerId"),
            )
        }

        client.on("wordAccepted") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onWordAccepted(
                word = data.optString("word"),
                definition = data.optString("definition"),
                pts = data.optInt("pts", 1),
                playedBy = data.optString("playedBy"),
                playerIndex = data.optInt("playerIndex", 0),
                scores = parseScores(data.optJSONArray("scores")),
                currentPlayer = data.optString("currentPlayer"),
                expectedStart = data.optString("expectedStart"),
                turnEndsAt = data.optNullableLong("turnEndsAt"),
                gameEndsAt = data.optNullableLong("gameEndsAt"),
            )
        }

        client.on("wordDefinition") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onWordDefinition(
                word = data.optString("word"),
                definition = data.optString("definition"),
            )
        }

        client.on("penalty") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onPenalty(
                penalisedPlayer = data.optString("penalisedPlayer"),
                reason = data.optString("reason"),
                scores = parseScores(data.optJSONArray("scores")),
                currentPlayer = data.optString("currentPlayer"),
                lastWord = data.optNullableString("lastWord") ?: "",
                definition = data.optString("definition"),
                expectedStart = data.optNullableString("expectedStart") ?: "",
                turnEndsAt = data.optNullableLong("turnEndsAt"),
                gameEndsAt = data.optNullableLong("gameEndsAt"),
            )
        }

        client.on("wordError") { args ->
            val msg = args.firstOrNull()?.toString() ?: "Invalid word"
            callbacks.onWordError(msg)
        }

        client.on("endGameRequest") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onEndGameRequest(data.optString("from", "Opponent"))
        }

        client.on("endGameDeclined") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onEndGameDeclined(data.optString("by", "Opponent"))
        }

        client.on("rematchPending") {
            callbacks.onRematchPending()
        }

        client.on("rematchRequested") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onRematchRequested(data.optString("from", "Opponent"))
        }

        client.on("rematchDeclined") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onRematchDeclined(data.optString("reason", "Opponent left the room."))
        }

        client.on("playerConnectionChanged") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onPlayerConnectionChanged(
                playerName = data.optString("playerName", "Opponent"),
                connected = data.optBoolean("connected", true),
                graceSeconds = data.optInt("graceSeconds", 25),
            )
        }

        client.on("gameOver") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onGameOver(
                GameOverResult(
                    reason = data.optString("reason"),
                    winner = data.optNullableString("winner"),
                    draw = data.optBoolean("draw", false),
                    isSolo = data.optBoolean("isSolo", false),
                    scores = parseScores(data.optJSONArray("scores")),
                ),
            )
        }

        client.on("actionError") { args ->
            val data = args.firstOrNull() as? JSONObject ?: return@on
            callbacks.onActionError(
                code = data.optString("code", "VALIDATION_ERROR"),
                message = data.optString("message", "Request failed"),
            )
        }

        socket = client
        client.connect()
    }

    fun disconnect() {
        socket?.off()
        socket?.disconnect()
        socket = null
    }

    fun startSolo(name: String, turnSeconds: Int, mode: GameMode) {
        socket?.emit(
            "startSolo",
            JSONObject().apply {
                put("name", name)
                put("turnSeconds", turnSeconds)
                put("mode", mode.apiValue)
            },
        )
    }

    fun createRoom(name: String, turnSeconds: Int, gameDuration: Int, mode: GameMode) {
        socket?.emit(
            "createRoom",
            JSONObject().apply {
                put("name", name)
                put("turnSeconds", turnSeconds)
                put("gameDuration", gameDuration)
                put("mode", mode.apiValue)
            },
        )
    }

    fun joinRoom(name: String, code: String) {
        socket?.emit(
            "joinRoom",
            JSONObject().apply {
                put("name", name)
                put("code", code)
            },
        )
    }

    fun reconnectSession(roomCode: String, sessionToken: String) {
        socket?.emit(
            "reconnectSession",
            JSONObject().apply {
                put("roomCode", roomCode)
                put("sessionToken", sessionToken)
            },
        )
    }

    fun submitWord(word: String) {
        socket?.emit(
            "submitWord",
            JSONObject().apply {
                put("word", word)
            },
        )
    }

    fun giveUp() {
        socket?.emit("giveUp")
    }

    fun requestEndGame() {
        socket?.emit("requestEndGame")
    }

    fun acceptEndGame() {
        socket?.emit("acceptEndGame")
    }

    fun declineEndGame() {
        socket?.emit("declineEndGame")
    }

    fun requestRematch() {
        socket?.emit("requestRematch")
    }

    fun leaveRoom() {
        socket?.emit("leaveRoom")
    }

    private fun parsePlayers(arr: JSONArray?): List<PlayerPublic> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                add(
                    PlayerPublic(
                        id = obj.optString("id"),
                        name = obj.optString("name"),
                        score = StringScore(obj.optInt("score", 0)),
                        connected = obj.optBoolean("connected", true),
                    ),
                )
            }
        }
    }

    private fun parseScores(arr: JSONArray?): List<PlayerScore> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                add(
                    PlayerScore(
                        name = obj.optString("name"),
                        score = obj.optInt("score", 0),
                    ),
                )
            }
        }
    }

    private fun parseWordLog(arr: JSONArray?): List<WordEntry> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                add(
                    WordEntry(
                        word = obj.optString("word"),
                        pts = obj.optInt("pts", 1),
                        playedBy = obj.optString("playedBy"),
                        playerIndex = obj.optInt("playerIndex", 0),
                        definition = obj.optString("definition"),
                    ),
                )
            }
        }
    }
}

private fun JSONObject.optNullableLong(key: String): Long? =
    if (!has(key) || isNull(key)) null else optLong(key)

private fun JSONObject.optNullableString(key: String): String? =
    if (!has(key) || isNull(key)) null else optString(key)
