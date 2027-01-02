package com.wordduel.app.ui.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.R
import com.wordduel.app.data.ThemeSeed

// Coin-Op Arcade feedback tokens matching apps/web/src/styles/index.css
val WordDuelGo = Color(0xFF2EC97D)
val WordDuelOnGo = Color(0xFF042414)
val WordDuelWarn = Color(0xFFFFDD57)
val WordDuelDanger = Color(0xFFE84D3D)

// Cabinet '88 (Default)
private val Cabinet88Scheme = darkColorScheme(
    primary = Color(0xFFF5A623),
    onPrimary = Color(0xFF1A1102),
    primaryContainer = Color(0xFF3D2A0D),
    onPrimaryContainer = Color(0xFFFFDF9E),
    secondary = Color(0xFFD6C1A3),
    onSecondary = Color(0xFF231910),
    secondaryContainer = Color(0xFF33271E),
    onSecondaryContainer = Color(0xFFFFF2D6),
    tertiary = Color(0xFFE84D3D),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFF3F1916),
    onTertiaryContainer = Color(0xFFFFD0CA),
    error = Color(0xFFFF7B6B),
    onError = Color(0xFF2E0805),
    errorContainer = Color(0xFF4C1813),
    onErrorContainer = Color(0xFFFFD8D2),
    surface = Color(0xFF15100D),
    surfaceContainerLowest = Color(0xFF0D0907),
    surfaceContainerLow = Color(0xFF1B1410),
    surfaceContainer = Color(0xFF211914),
    surfaceContainerHigh = Color(0xFF2A2019),
    surfaceContainerHighest = Color(0xFF35281F),
    onSurface = Color(0xFFFFF2D6),
    onSurfaceVariant = Color(0xFFB09A7C),
    outline = Color(0xFF705843),
    outlineVariant = Color(0xFF4C3A2B),
)

// Namco Black
private val NamcoBlackScheme = darkColorScheme(
    primary = Color(0xFF38BDF8),
    onPrimary = Color(0xFF041926),
    primaryContainer = Color(0xFF0E324A),
    onPrimaryContainer = Color(0xFFCCEEFF),
    secondary = Color(0xFFB0BCD9),
    onSecondary = Color(0xFF101624),
    secondaryContainer = Color(0xFF1C2436),
    onSecondaryContainer = Color(0xFFF5F7FF),
    tertiary = Color(0xFFFF4D6D),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFF471222),
    onTertiaryContainer = Color(0xFFFFD1DB),
    error = Color(0xFFFF6B81),
    onError = Color(0xFF2E050D),
    errorContainer = Color(0xFF4A121D),
    onErrorContainer = Color(0xFFFFD6DC),
    surface = Color(0xFF08090C),
    surfaceContainerLowest = Color(0xFF040507),
    surfaceContainerLow = Color(0xFF0E1118),
    surfaceContainer = Color(0xFF12151E),
    surfaceContainerHigh = Color(0xFF1A1F2C),
    surfaceContainerHighest = Color(0xFF232A3C),
    onSurface = Color(0xFFF5F7FF),
    onSurfaceVariant = Color(0xFF8C96B0),
    outline = Color(0xFF4E5B7D),
    outlineVariant = Color(0xFF2F3852),
)

// Neo-Geo Navy
private val NeoGeoNavyScheme = darkColorScheme(
    primary = Color(0xFFFFBE0B),
    onPrimary = Color(0xFF1C1400),
    primaryContainer = Color(0xFF4A3806),
    onPrimaryContainer = Color(0xFFFFEDB3),
    secondary = Color(0xFFC2CFEE),
    onSecondary = Color(0xFF141E40),
    secondaryContainer = Color(0xFF243469),
    onSecondaryContainer = Color(0xFFFFF4E6),
    tertiary = Color(0xFFFF006E),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFF4D0827),
    onTertiaryContainer = Color(0xFFFFCCE1),
    error = Color(0xFFFF5C8A),
    onError = Color(0xFF2E0411),
    errorContainer = Color(0xFF4D0F22),
    onErrorContainer = Color(0xFFFFD4DF),
    surface = Color(0xFF111936),
    surfaceContainerLowest = Color(0xFF0A0F22),
    surfaceContainerLow = Color(0xFF152045),
    surfaceContainer = Color(0xFF1A2650),
    surfaceContainerHigh = Color(0xFF233266),
    surfaceContainerHighest = Color(0xFF2C3E7D),
    onSurface = Color(0xFFFFF4E6),
    onSurfaceVariant = Color(0xFFA1B2DB),
    outline = Color(0xFF566EB8),
    outlineVariant = Color(0xFF3B4F8F),
)

// Famicom Cream (Light)
private val FamicomCreamScheme = lightColorScheme(
    primary = Color(0xFFC92A2A),
    onPrimary = Color(0xFFFFF9EF),
    primaryContainer = Color(0xFFF7D6D6),
    onPrimaryContainer = Color(0xFF541111),
    secondary = Color(0xFF4A4038),
    onSecondary = Color(0xFFFFF9EF),
    secondaryContainer = Color(0xFFDFD0B9),
    onSecondaryContainer = Color(0xFF1F1A17),
    tertiary = Color(0xFF1F7A7A),
    onTertiary = Color(0xFFFFF9EF),
    tertiaryContainer = Color(0xFFCFE8E8),
    onTertiaryContainer = Color(0xFF0E3C3C),
    error = Color(0xFFB3261E),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFF9DEDC),
    onErrorContainer = Color(0xFF410E0B),
    surface = Color(0xFFF2E9DB),
    surfaceContainerLowest = Color(0xFFFFF9EF),
    surfaceContainerLow = Color(0xFFECE0CE),
    surfaceContainer = Color(0xFFE6D9C5),
    surfaceContainerHigh = Color(0xFFDFD0B9),
    surfaceContainerHighest = Color(0xFFD5C4AA),
    onSurface = Color(0xFF1F1A17),
    onSurfaceVariant = Color(0xFF665A4F),
    outline = Color(0xFF8B7B6A),
    outlineVariant = Color(0xFFB9AA96),
)

// Single cohesive font: Jersey 20 (SIL OFL) bundled in res/font/jersey_20.ttf.
val JerseyFont = FontFamily(
    Font(R.font.jersey_20, FontWeight.Normal),
)

private val NoFontPadding = PlatformTextStyle(includeFontPadding = false)

private val WordDuelTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 54.sp,
        lineHeight = 56.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 3.sp,
        platformStyle = NoFontPadding,
    ),
    displaySmall = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 44.sp,
        lineHeight = 46.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 2.sp,
        platformStyle = NoFontPadding,
    ),
    headlineLarge = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 36.sp,
        lineHeight = 40.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 1.sp,
        platformStyle = NoFontPadding,
    ),
    headlineMedium = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 30.sp,
        lineHeight = 34.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.6.sp,
        platformStyle = NoFontPadding,
    ),
    headlineSmall = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 26.sp,
        lineHeight = 30.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.5.sp,
        platformStyle = NoFontPadding,
    ),
    titleLarge = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 24.sp,
        lineHeight = 26.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.8.sp,
        platformStyle = NoFontPadding,
    ),
    titleMedium = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 20.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.6.sp,
        platformStyle = NoFontPadding,
    ),
    titleSmall = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 18.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.4.sp,
        platformStyle = NoFontPadding,
    ),
    bodyLarge = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 19.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    bodyMedium = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 17.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    bodySmall = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 15.sp,
        lineHeight = 19.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    labelLarge = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 16.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.6.sp,
        platformStyle = NoFontPadding,
    ),
    labelMedium = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 14.sp,
        lineHeight = 18.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.8.sp,
        platformStyle = NoFontPadding,
    ),
    labelSmall = TextStyle(
        fontFamily = JerseyFont,
        fontSize = 13.sp,
        lineHeight = 16.sp,
        fontWeight = FontWeight.Normal,
        letterSpacing = 0.8.sp,
        platformStyle = NoFontPadding,
    ),
)

@Composable
fun WordDuelTheme(
    darkModeOverride: Boolean?,
    themeSeed: ThemeSeed,
    content: @Composable () -> Unit,
) {
    val targetScheme: ColorScheme = when {
        darkModeOverride == false -> FamicomCreamScheme
        themeSeed == ThemeSeed.TEAL -> NamcoBlackScheme
        themeSeed == ThemeSeed.INDIGO -> NeoGeoNavyScheme
        themeSeed == ThemeSeed.CRIMSON -> FamicomCreamScheme
        else -> Cabinet88Scheme
    }

    val anim = tween<Color>(durationMillis = 220)
    val animatedScheme = targetScheme.copy(
        primary = animateColorAsState(targetScheme.primary, anim, label = "primary").value,
        onPrimary = animateColorAsState(targetScheme.onPrimary, anim, label = "onPrimary").value,
        primaryContainer = animateColorAsState(targetScheme.primaryContainer, anim, label = "primaryContainer").value,
        onPrimaryContainer = animateColorAsState(targetScheme.onPrimaryContainer, anim, label = "onPrimaryContainer").value,
        secondary = animateColorAsState(targetScheme.secondary, anim, label = "secondary").value,
        secondaryContainer = animateColorAsState(targetScheme.secondaryContainer, anim, label = "secondaryContainer").value,
        onSecondaryContainer = animateColorAsState(targetScheme.onSecondaryContainer, anim, label = "onSecondaryContainer").value,
        tertiary = animateColorAsState(targetScheme.tertiary, anim, label = "tertiary").value,
        tertiaryContainer = animateColorAsState(targetScheme.tertiaryContainer, anim, label = "tertiaryContainer").value,
        onTertiaryContainer = animateColorAsState(targetScheme.onTertiaryContainer, anim, label = "onTertiaryContainer").value,
        surface = animateColorAsState(targetScheme.surface, anim, label = "surface").value,
        surfaceContainerLowest = animateColorAsState(targetScheme.surfaceContainerLowest, anim, label = "surfaceLowest").value,
        surfaceContainerLow = animateColorAsState(targetScheme.surfaceContainerLow, anim, label = "surfaceLow").value,
        surfaceContainer = animateColorAsState(targetScheme.surfaceContainer, anim, label = "surfaceContainer").value,
        surfaceContainerHigh = animateColorAsState(targetScheme.surfaceContainerHigh, anim, label = "surfaceHigh").value,
        surfaceContainerHighest = animateColorAsState(targetScheme.surfaceContainerHighest, anim, label = "surfaceHighest").value,
        onSurface = animateColorAsState(targetScheme.onSurface, anim, label = "onSurface").value,
        onSurfaceVariant = animateColorAsState(targetScheme.onSurfaceVariant, anim, label = "onSurfaceVariant").value,
        outline = animateColorAsState(targetScheme.outline, anim, label = "outline").value,
        outlineVariant = animateColorAsState(targetScheme.outlineVariant, anim, label = "outlineVariant").value,
    )

    MaterialTheme(
        colorScheme = animatedScheme,
        typography = WordDuelTypography,
        content = content,
    )
}

/** Open coin-op drifting starfield matching .wd-starfield in apps/web. */
@Composable
fun WordDuelAmbientBackdrop(content: @Composable () -> Unit) {
    val surface = MaterialTheme.colorScheme.surface
    val starWhite = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.34f)
    val starPrimary = MaterialTheme.colorScheme.primary.copy(alpha = 0.42f)
    val starGo = WordDuelGo.copy(alpha = 0.38f)
    val starTertiary = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.36f)

    val driftTransition = rememberInfiniteTransition(label = "starDrift")
    val drift by driftTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 20000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "starProgress",
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(surface),
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            val colors = listOf(starWhite, starPrimary, starGo, starTertiary)
            for (i in 0 until 32) {
                val fx = ((i * 37 + 11) % 97) / 97f
                val fyBase = ((i * 53 + 17) % 100) / 100f
                val speed = 1f + (i % 3) * 0.4f
                val fy = (fyBase + drift * speed) % 1f
                val radius = if (i % 4 == 0) 2.2f else 1.5f
                drawCircle(
                    color = colors[i % colors.size],
                    radius = radius,
                    center = Offset(w * fx, h * fy),
                )
            }
        }
        content()
    }
}

/** Solid arcade checker stripe separating the top HUD from the open playfield. */
@Composable
fun CheckerStripe(modifier: Modifier = Modifier) {
    val color = MaterialTheme.colorScheme.primary.copy(alpha = 0.38f)
    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(6.dp),
    ) {
        val block = 12.dp.toPx()
        var x = 0f
        while (x < size.width) {
            drawRect(
                color = color,
                topLeft = Offset(x, 0f),
                size = Size(block, size.height),
            )
            x += block * 2f
        }
    }
}
