package com.wordduel.app.data

enum class Screen {
    LOBBY,
    WAITING,
    GAME,
    OVER,
}

enum class GameMode(val apiValue: String, val label: String) {
    ELIMINATION("elimination", "Elimination"),
    PENALTY("penalty", "Penalty"),
    ;

    companion object {
        fun fromApi(value: String?): GameMode =
            entries.firstOrNull { it.apiValue == value } ?: ELIMINATION
    }
}

enum class RematchStatus {
    IDLE,
    PENDING,
    REQUESTED,
    DECLINED,
}

enum class ThemeSeed(val label: String, val hex: Long) {
    DYNAMIC("System", 0xFF6750A4),
    INDIGO("Indigo", 0xFF6750A4),
    TEAL("Teal", 0xFF006874),
    CRIMSON("Crimson", 0xFF9C4146),
    SAGE("Sage", 0xFF386A20),
    AMBER("Amber", 0xFF7C5800),
}

data class PlayerPublic(
    val id: String,
    val name: String,
    val score: StringScore = StringScore(0),
    val connected: Boolean = true,
) {
    val points: Int get() = score.value
}

@JvmInline
value class StringScore(val value: Int)

data class PlayerScore(
    val name: String,
    val score: Int,
)

data class WordEntry(
    val word: String,
    val pts: Int,
    val playedBy: String,
    val playerIndex: Int,
    val definition: String = "",
)

data class GameOverResult(
    val reason: String,
    val winner: String?,
    val draw: Boolean,
    val isSolo: Boolean,
    val scores: List<PlayerScore>,
)

data class GameUiState(
    val screen: Screen = Screen.LOBBY,
    val connected: Boolean = false,
    val reconnecting: Boolean = false,
    val serverUrl: String = "",
    val roomCode: String = "",
    val myPlayerId: String = "",
    val sessionToken: String = "",
    val players: List<PlayerPublic> = emptyList(),
    val currentPlayer: String = "",
    val isSolo: Boolean = false,
    val mode: GameMode = GameMode.ELIMINATION,
    val turnSeconds: Int = 15,
    val turnEndsAt: Long? = null,
    val gameDuration: Int = 0,
    val gameEndsAt: Long? = null,
    val round: Int = 1,
    val wordLog: List<WordEntry> = emptyList(),
    val lastWord: String = "",
    val lastDefinition: String = "",
    val expectedStart: String = "",
    val wordError: String = "",
    val penaltyFlash: String = "",
    val endGameRequestFrom: String? = null,
    val rematchStatus: RematchStatus = RematchStatus.IDLE,
    val rematchMessage: String = "",
    val gameOverResult: GameOverResult? = null,
    val opponentConnectionNotice: String? = null,
    val snackbarMessage: String? = null,
    val savedName: String = "",
    val pbScore: Int = 0,
    val pbChain: Int = 0,
    val isNewBest: Boolean = false,
    val muted: Boolean = false,
    val darkMode: Boolean? = null,
    val themeSeed: ThemeSeed = ThemeSeed.DYNAMIC,
    val deepLinkRoomCode: String = "",
)
