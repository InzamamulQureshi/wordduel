package com.wordduel.app.viewmodel

import android.app.Application
import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import androidx.lifecycle.AndroidViewModel
import com.wordduel.app.BuildConfig
import com.wordduel.app.data.GameMode
import com.wordduel.app.data.GameOverResult
import com.wordduel.app.data.GameUiState
import com.wordduel.app.data.PlayerPublic
import com.wordduel.app.data.PlayerScore
import com.wordduel.app.data.RematchStatus
import com.wordduel.app.data.Screen
import com.wordduel.app.data.SocketCallbacks
import com.wordduel.app.data.SocketService
import com.wordduel.app.data.StringScore
import com.wordduel.app.data.ThemeSeed
import com.wordduel.app.data.WordEntry
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

class GameViewModel(application: Application) : AndroidViewModel(application), SocketCallbacks {
    private val prefs = application.getSharedPreferences("wordduel_prefs", Context.MODE_PRIVATE)
    private val socketService = SocketService(this)
    private var toneGenerator: ToneGenerator? = try {
        ToneGenerator(AudioManager.STREAM_NOTIFICATION, 45)
    } catch (_: RuntimeException) {
        null
    }

    private val _state = MutableStateFlow(loadInitialState())
    val state: StateFlow<GameUiState> = _state.asStateFlow()

    init {
        socketService.connect(_state.value.serverUrl)
    }

    private fun loadInitialState(): GameUiState {
        val savedSeed = prefs.getString("theme_seed", ThemeSeed.DYNAMIC.name)
        val seed = ThemeSeed.entries.firstOrNull { it.name == savedSeed } ?: ThemeSeed.DYNAMIC
        val darkPref = if (prefs.contains("dark_mode")) prefs.getBoolean("dark_mode", true) else null
        return GameUiState(
            serverUrl = prefs.getString("server_url", null) ?: BuildConfig.DEFAULT_SERVER_URL,
            savedName = prefs.getString("player_name", "") ?: "",
            pbScore = prefs.getInt("pb_score", 0),
            pbChain = prefs.getInt("pb_chain", 0),
            muted = prefs.getBoolean("muted", false),
            darkMode = darkPref,
            themeSeed = seed,
        )
    }

    fun applyDeepLinkRoomCode(code: String) {
        val clean = code.trim().uppercase()
        if (clean.length == 5 && clean.all { it.isLetterOrDigit() }) {
            _state.update { it.copy(deepLinkRoomCode = clean) }
        }
    }

    fun updateServerUrl(newUrl: String) {
        val clean = newUrl.trim().ifEmpty { BuildConfig.DEFAULT_SERVER_URL }.trimEnd('/')
        prefs.edit().putString("server_url", clean).apply()
        _state.update { it.copy(serverUrl = clean, connected = false) }
        socketService.connect(clean)
    }

    fun toggleMute() {
        _state.update { current ->
            val next = !current.muted
            prefs.edit().putBoolean("muted", next).apply()
            current.copy(muted = next)
        }
    }

    fun toggleDarkMode(currentlyDark: Boolean) {
        val next = !currentlyDark
        prefs.edit().putBoolean("dark_mode", next).apply()
        _state.update { it.copy(darkMode = next) }
    }

    fun selectThemeSeed(seed: ThemeSeed) {
        prefs.edit().putString("theme_seed", seed.name).apply()
        _state.update { it.copy(themeSeed = seed) }
    }

    fun dismissSnackbar() {
        _state.update { it.copy(snackbarMessage = null) }
    }

    fun clearPenaltyFlash() {
        _state.update { it.copy(penaltyFlash = "") }
    }

    fun startSolo(name: String, turnSeconds: Int, mode: GameMode) {
        val cleanName = name.trim().ifEmpty { "Player" }
        savePlayerName(cleanName)
        socketService.startSolo(cleanName, turnSeconds, mode)
    }

    fun createRoom(name: String, turnSeconds: Int, gameDuration: Int, mode: GameMode) {
        val cleanName = name.trim()
        if (cleanName.isEmpty()) {
            showSnackbar("Enter your display name first.")
            return
        }
        savePlayerName(cleanName)
        socketService.createRoom(cleanName, turnSeconds, gameDuration, mode)
    }

    fun joinRoom(name: String, code: String) {
        val cleanName = name.trim()
        val cleanCode = code.trim().uppercase()
        if (cleanName.isEmpty()) {
            showSnackbar("Enter your display name first.")
            return
        }
        if (cleanCode.length != 5) {
            showSnackbar("Enter the 5-character room code.")
            return
        }
        savePlayerName(cleanName)
        socketService.joinRoom(cleanName, cleanCode)
    }

    fun submitWord(word: String) {
        val clean = word.trim().lowercase()
        if (clean.isEmpty()) return
        socketService.submitWord(clean)
    }

    fun giveUp() = socketService.giveUp()

    fun requestEndGame() {
        socketService.requestEndGame()
        showSnackbar("End match request sent — waiting for opponent.")
    }

    fun acceptEndGame() {
        _state.update { it.copy(endGameRequestFrom = null) }
        socketService.acceptEndGame()
    }

    fun declineEndGame() {
        _state.update { it.copy(endGameRequestFrom = null) }
        socketService.declineEndGame()
    }

    fun requestRematch() = socketService.requestRematch()

    fun leaveRoom() {
        socketService.leaveRoom()
        clearActiveSession()
        _state.update {
            it.copy(
                screen = Screen.LOBBY,
                roomCode = "",
                players = emptyList(),
                wordLog = emptyList(),
                lastWord = "",
                lastDefinition = "",
                expectedStart = "",
                wordError = "",
                penaltyFlash = "",
                endGameRequestFrom = null,
                rematchStatus = RematchStatus.IDLE,
                rematchMessage = "",
                gameOverResult = null,
                opponentConnectionNotice = null,
                isNewBest = false,
            )
        }
    }

    fun playLowTimeTick() {
        if (_state.value.muted) return
        toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP, 45)
    }

    private fun playSound(tone: Int, durationMs: Int) {
        if (_state.value.muted) return
        toneGenerator?.startTone(tone, durationMs)
    }

    private fun showSnackbar(message: String) {
        _state.update { it.copy(snackbarMessage = message) }
    }

    private fun savePlayerName(name: String) {
        prefs.edit().putString("player_name", name).apply()
        _state.update { it.copy(savedName = name) }
    }

    private fun saveActiveSession(roomCode: String, sessionToken: String) {
        prefs.edit()
            .putString("active_room_code", roomCode)
            .putString("active_session_token", sessionToken)
            .apply()
    }

    private fun clearActiveSession() {
        prefs.edit()
            .remove("active_room_code")
            .remove("active_session_token")
            .apply()
    }

    // --- SocketCallbacks ---

    override fun onConnected() {
        _state.update { it.copy(connected = true, reconnecting = false) }
        val roomCode = prefs.getString("active_room_code", null)
        val token = prefs.getString("active_session_token", null)
        if (!roomCode.isNullOrBlank() && !token.isNullOrBlank()) {
            socketService.reconnectSession(roomCode, token)
        }
    }

    override fun onDisconnected() {
        _state.update {
            it.copy(
                connected = false,
                reconnecting = it.screen == Screen.WAITING || it.screen == Screen.GAME,
            )
        }
    }

    override fun onRoomCreated(
        code: String,
        mode: GameMode,
        turnSeconds: Int,
        gameDuration: Int,
        sessionToken: String,
        playerId: String,
    ) {
        saveActiveSession(code, sessionToken)
        _state.update {
            it.copy(
                screen = Screen.WAITING,
                roomCode = code,
                mode = mode,
                turnSeconds = turnSeconds,
                gameDuration = gameDuration,
                sessionToken = sessionToken,
                myPlayerId = playerId,
                isSolo = false,
                snackbarMessage = null,
            )
        }
    }

    override fun onGameStart(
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
    ) {
        val resolvedToken = sessionToken ?: _state.value.sessionToken
        val resolvedId = myPlayerId ?: _state.value.myPlayerId
        if (resolvedToken.isNotBlank()) saveActiveSession(roomCode, resolvedToken)
        _state.update {
            it.copy(
                screen = Screen.GAME,
                roomCode = roomCode,
                players = players,
                currentPlayer = currentPlayer,
                mode = mode,
                turnSeconds = turnSeconds,
                turnEndsAt = turnEndsAt,
                gameDuration = gameDuration,
                gameEndsAt = gameEndsAt,
                isSolo = isSolo,
                sessionToken = resolvedToken,
                myPlayerId = resolvedId,
                round = 1,
                wordLog = emptyList(),
                lastWord = "",
                lastDefinition = "",
                expectedStart = "",
                wordError = "",
                penaltyFlash = "",
                endGameRequestFrom = null,
                rematchStatus = RematchStatus.IDLE,
                rematchMessage = "",
                gameOverResult = null,
                opponentConnectionNotice = null,
                isNewBest = false,
                snackbarMessage = null,
            )
        }
    }

    override fun onGameSync(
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
    ) {
        saveActiveSession(roomCode, sessionToken)
        val screen = when (phase) {
            "waiting" -> Screen.WAITING
            "over" -> Screen.OVER
            else -> Screen.GAME
        }
        _state.update {
            it.copy(
                screen = screen,
                reconnecting = false,
                roomCode = roomCode,
                isSolo = isSolo,
                mode = mode,
                turnSeconds = turnSeconds,
                turnEndsAt = turnEndsAt,
                gameDuration = gameDuration,
                gameEndsAt = gameEndsAt,
                players = players,
                currentPlayer = currentPlayer,
                lastWord = lastWord,
                lastDefinition = lastDefinition,
                expectedStart = expectedStart,
                wordLog = wordLog,
                round = round,
                sessionToken = sessionToken,
                myPlayerId = myPlayerId,
                opponentConnectionNotice = null,
                snackbarMessage = "Reconnected to match",
            )
        }
    }

    override fun onWordAccepted(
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
    ) {
        playSound(ToneGenerator.TONE_PROP_ACK, 90)
        _state.update { state ->
            val updatedPlayers = state.players.map { pl ->
                val match = scores.firstOrNull { it.name == pl.name }
                if (match != null) pl.copy(score = StringScore(match.score)) else pl
            }
            val newEntry = WordEntry(
                word = word,
                pts = pts,
                playedBy = playedBy,
                playerIndex = playerIndex,
                definition = definition,
            )
            state.copy(
                players = updatedPlayers,
                currentPlayer = currentPlayer,
                lastWord = word,
                lastDefinition = definition,
                expectedStart = expectedStart,
                turnEndsAt = turnEndsAt,
                gameEndsAt = gameEndsAt,
                round = state.round + 1,
                wordLog = state.wordLog + newEntry,
                wordError = "",
            )
        }
    }

    override fun onWordDefinition(word: String, definition: String) {
        _state.update { state ->
            val updatedLog = state.wordLog.map { entry ->
                if (entry.word == word) entry.copy(definition = definition) else entry
            }
            val updatedLastDef = if (state.lastWord == word) definition else state.lastDefinition
            state.copy(wordLog = updatedLog, lastDefinition = updatedLastDef)
        }
    }

    override fun onPenalty(
        penalisedPlayer: String,
        reason: String,
        scores: List<PlayerScore>,
        currentPlayer: String,
        lastWord: String,
        definition: String,
        expectedStart: String,
        turnEndsAt: Long?,
        gameEndsAt: Long?,
    ) {
        playSound(ToneGenerator.TONE_PROP_NACK, 150)
        _state.update { state ->
            val updatedPlayers = state.players.map { pl ->
                val match = scores.firstOrNull { it.name == pl.name }
                if (match != null) pl.copy(score = StringScore(match.score)) else pl
            }
            state.copy(
                players = updatedPlayers,
                currentPlayer = currentPlayer,
                lastWord = lastWord,
                lastDefinition = definition,
                expectedStart = expectedStart,
                turnEndsAt = turnEndsAt,
                gameEndsAt = gameEndsAt,
                wordError = "",
                penaltyFlash = "$penalisedPlayer: $reason (-3 pts)",
            )
        }
    }

    override fun onWordError(message: String) {
        _state.update { it.copy(wordError = message) }
    }

    override fun onEndGameRequest(from: String) {
        _state.update { it.copy(endGameRequestFrom = from) }
    }

    override fun onEndGameDeclined(by: String) {
        _state.update {
            it.copy(
                endGameRequestFrom = null,
                snackbarMessage = "$by declined to end early.",
            )
        }
    }

    override fun onRematchPending() {
        _state.update {
            it.copy(
                rematchStatus = RematchStatus.PENDING,
                rematchMessage = "Waiting for opponent to accept...",
            )
        }
    }

    override fun onRematchRequested(from: String) {
        _state.update {
            it.copy(
                rematchStatus = RematchStatus.REQUESTED,
                rematchMessage = "$from wants a rematch!",
            )
        }
    }

    override fun onRematchDeclined(reason: String) {
        clearActiveSession()
        _state.update {
            it.copy(
                rematchStatus = RematchStatus.DECLINED,
                rematchMessage = reason,
            )
        }
    }

    override fun onPlayerConnectionChanged(
        playerName: String,
        connected: Boolean,
        graceSeconds: Int,
    ) {
        _state.update { state ->
            val updatedPlayers = state.players.map { pl ->
                if (pl.name == playerName) pl.copy(connected = connected) else pl
            }
            state.copy(
                players = updatedPlayers,
                opponentConnectionNotice = if (connected) {
                    null
                } else {
                    "$playerName disconnected — waiting up to ${graceSeconds}s to reconnect..."
                },
            )
        }
    }

    override fun onGameOver(result: GameOverResult) {
        val myName = _state.value.players.firstOrNull { it.id == _state.value.myPlayerId }?.name
        val iWon = !result.isSolo && !result.draw && result.winner != null && result.winner == myName
        playSound(
            if (iWon) {
                ToneGenerator.TONE_PROP_BEEP2
            } else {
                ToneGenerator.TONE_PROP_NACK
            },
            200,
        )

        _state.update { state ->
            var pbScore = state.pbScore
            var pbChain = state.pbChain
            var isNewBest = false

            if (result.isSolo) {
                val myScore = result.scores.firstOrNull()?.score ?: state.players.firstOrNull()?.points ?: 0
                val chainLen = state.wordLog.size
                if (myScore > pbScore) {
                    pbScore = myScore
                    isNewBest = true
                    prefs.edit().putInt("pb_score", pbScore).apply()
                }
                if (chainLen > pbChain) {
                    pbChain = chainLen
                    isNewBest = true
                    prefs.edit().putInt("pb_chain", pbChain).apply()
                }
            }

            if (result.reason.startsWith("Opponent")) {
                clearActiveSession()
            }

            state.copy(
                screen = Screen.OVER,
                endGameRequestFrom = null,
                opponentConnectionNotice = null,
                gameOverResult = result,
                pbScore = pbScore,
                pbChain = pbChain,
                isNewBest = isNewBest,
            )
        }
    }

    override fun onActionError(code: String, message: String) {
        if (code == "SESSION_EXPIRED") {
            clearActiveSession()
            _state.update {
                it.copy(
                    screen = Screen.LOBBY,
                    roomCode = "",
                    players = emptyList(),
                    snackbarMessage = message,
                )
            }
        } else {
            showSnackbar(message)
        }
    }

    override fun onCleared() {
        super.onCleared()
        socketService.disconnect()
        toneGenerator?.release()
        toneGenerator = null
    }
}
