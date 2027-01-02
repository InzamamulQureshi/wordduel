package com.wordduel.app.ui.theme

import android.os.Build
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordduel.app.R
import com.wordduel.app.data.ThemeSeed

// Playful arcade accent tokens shared with apps/web/src/styles/index.css.
val WordDuelGo = Color(0xFF34D399)
val WordDuelOnGo = Color(0xFF052E16)
val WordDuelWarn = Color(0xFFFBBF24)
val WordDuelDanger = Color(0xFFF87171)

// Generated from @material/material-color-utilities SchemeTonalSpot for exact Web parity.

private val IndigoDark = darkColorScheme(
    primary = Color(0xFFCFBDFE),
    onPrimary = Color(0xFF36275D),
    primaryContainer = Color(0xFF4D3D75),
    onPrimaryContainer = Color(0xFFE9DDFF),
    secondary = Color(0xFFCBC2DB),
    onSecondary = Color(0xFF332D41),
    secondaryContainer = Color(0xFF4A4458),
    onSecondaryContainer = Color(0xFFE8DEF8),
    tertiary = Color(0xFFEFB8C8),
    onTertiary = Color(0xFF4A2532),
    tertiaryContainer = Color(0xFF633B48),
    onTertiaryContainer = Color(0xFFFFD9E3),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    surface = Color(0xFF141218),
    surfaceContainerLowest = Color(0xFF0F0D13),
    surfaceContainerLow = Color(0xFF1D1B20),
    surfaceContainer = Color(0xFF211F24),
    surfaceContainerHigh = Color(0xFF2B292F),
    surfaceContainerHighest = Color(0xFF36343A),
    onSurface = Color(0xFFE6E0E9),
    onSurfaceVariant = Color(0xFFCAC4CF),
    outline = Color(0xFF948F99),
    outlineVariant = Color(0xFF49454E),
)

private val IndigoLight = lightColorScheme(
    primary = Color(0xFF65558F),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFE9DDFF),
    onPrimaryContainer = Color(0xFF4D3D75),
    secondary = Color(0xFF625B71),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE8DEF8),
    onSecondaryContainer = Color(0xFF4A4458),
    tertiary = Color(0xFF7E5260),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFFFD9E3),
    onTertiaryContainer = Color(0xFF633B48),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF93000A),
    surface = Color(0xFFFDF7FF),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF8F2FA),
    surfaceContainer = Color(0xFFF2ECF4),
    surfaceContainerHigh = Color(0xFFECE6EE),
    surfaceContainerHighest = Color(0xFFE6E0E9),
    onSurface = Color(0xFF1D1B20),
    onSurfaceVariant = Color(0xFF49454E),
    outline = Color(0xFF7A757F),
    outlineVariant = Color(0xFFCAC4CF),
)

private val TealDark = darkColorScheme(
    primary = Color(0xFF82D3E1),
    onPrimary = Color(0xFF00363D),
    primaryContainer = Color(0xFF004F58),
    onPrimaryContainer = Color(0xFF9EEFFE),
    secondary = Color(0xFFB1CBD0),
    onSecondary = Color(0xFF1C3438),
    secondaryContainer = Color(0xFF334B4F),
    onSecondaryContainer = Color(0xFFCDE7EC),
    tertiary = Color(0xFFBBC6EA),
    onTertiary = Color(0xFF24304D),
    tertiaryContainer = Color(0xFF3B4665),
    onTertiaryContainer = Color(0xFFD9E2FF),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    surface = Color(0xFF0E1415),
    surfaceContainerLowest = Color(0xFF090F10),
    surfaceContainerLow = Color(0xFF171D1E),
    surfaceContainer = Color(0xFF1B2122),
    surfaceContainerHigh = Color(0xFF252B2C),
    surfaceContainerHighest = Color(0xFF303637),
    onSurface = Color(0xFFDEE3E5),
    onSurfaceVariant = Color(0xFFBFC8CA),
    outline = Color(0xFF899294),
    outlineVariant = Color(0xFF3F484A),
)

private val TealLight = lightColorScheme(
    primary = Color(0xFF006874),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFF9EEFFE),
    onPrimaryContainer = Color(0xFF004F58),
    secondary = Color(0xFF4A6267),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFCDE7EC),
    onSecondaryContainer = Color(0xFF334B4F),
    tertiary = Color(0xFF535E7D),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFDAE2FF),
    onTertiaryContainer = Color(0xFF3B4665),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF93000A),
    surface = Color(0xFFF5FAFB),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFEFF5F6),
    surfaceContainer = Color(0xFFE9EFF0),
    surfaceContainerHigh = Color(0xFFE3E9EA),
    surfaceContainerHighest = Color(0xFFDEE3E5),
    onSurface = Color(0xFF171D1E),
    onSurfaceVariant = Color(0xFF3F484A),
    outline = Color(0xFF6F797B),
    outlineVariant = Color(0xFFBFC8CA),
)

private val CrimsonDark = darkColorScheme(
    primary = Color(0xFFFFB3B3),
    onPrimary = Color(0xFF561D21),
    primaryContainer = Color(0xFF733336),
    onPrimaryContainer = Color(0xFFFFDAD9),
    secondary = Color(0xFFE6BDBC),
    onSecondary = Color(0xFF44292A),
    secondaryContainer = Color(0xFF5D3F3F),
    onSecondaryContainer = Color(0xFFFFDAD9),
    tertiary = Color(0xFFE5C18D),
    onTertiary = Color(0xFF422C05),
    tertiaryContainer = Color(0xFF5B421A),
    onTertiaryContainer = Color(0xFFFFDDAF),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    surface = Color(0xFF1A1111),
    surfaceContainerLowest = Color(0xFF140C0C),
    surfaceContainerLow = Color(0xFF221919),
    surfaceContainer = Color(0xFF271D1D),
    surfaceContainerHigh = Color(0xFF322827),
    surfaceContainerHighest = Color(0xFF3D3232),
    onSurface = Color(0xFFF0DEDE),
    onSurfaceVariant = Color(0xFFD7C1C1),
    outline = Color(0xFFA08C8C),
    outlineVariant = Color(0xFF524343),
)

private val CrimsonLight = lightColorScheme(
    primary = Color(0xFF8F4A4C),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFFFDAD9),
    onPrimaryContainer = Color(0xFF733336),
    secondary = Color(0xFF775656),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFFFDAD9),
    onSecondaryContainer = Color(0xFF5D3F3F),
    tertiary = Color(0xFF755A2F),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFFFDDAF),
    onTertiaryContainer = Color(0xFF5B421A),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF93000A),
    surface = Color(0xFFFFF8F7),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFFFF0F0),
    surfaceContainer = Color(0xFFFCEAE9),
    surfaceContainerHigh = Color(0xFFF6E4E3),
    surfaceContainerHighest = Color(0xFFF0DEDE),
    onSurface = Color(0xFF221919),
    onSurfaceVariant = Color(0xFF524343),
    outline = Color(0xFF857372),
    outlineVariant = Color(0xFFD7C1C1),
)

private val SageDark = darkColorScheme(
    primary = Color(0xFFA9D291),
    onPrimary = Color(0xFF173807),
    primaryContainer = Color(0xFF2D4F1C),
    onPrimaryContainer = Color(0xFFC5EFAB),
    secondary = Color(0xFFBDCBB0),
    onSecondary = Color(0xFF283420),
    secondaryContainer = Color(0xFF3E4A35),
    onSecondaryContainer = Color(0xFFD8E7CB),
    tertiary = Color(0xFFA0CFD0),
    onTertiary = Color(0xFF003738),
    tertiaryContainer = Color(0xFF1E4E4F),
    onTertiaryContainer = Color(0xFFBBEBEC),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    surface = Color(0xFF11140F),
    surfaceContainerLowest = Color(0xFF0C0F0A),
    surfaceContainerLow = Color(0xFF191D16),
    surfaceContainer = Color(0xFF1D211A),
    surfaceContainerHigh = Color(0xFF282B24),
    surfaceContainerHighest = Color(0xFF32362F),
    onSurface = Color(0xFFE1E4D9),
    onSurfaceVariant = Color(0xFFC3C8BB),
    outline = Color(0xFF8D9286),
    outlineVariant = Color(0xFF43483E),
)

private val SageLight = lightColorScheme(
    primary = Color(0xFF446732),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFC5EFAB),
    onPrimaryContainer = Color(0xFF2D4F1C),
    secondary = Color(0xFF55624C),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFD8E7CB),
    onSecondaryContainer = Color(0xFF3E4A35),
    tertiary = Color(0xFF386666),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFBBEBEC),
    onTertiaryContainer = Color(0xFF1E4E4F),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF93000A),
    surface = Color(0xFFF8FAF0),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF2F5EA),
    surfaceContainer = Color(0xFFEDEFE5),
    surfaceContainerHigh = Color(0xFFE7E9DF),
    surfaceContainerHighest = Color(0xFFE1E4D9),
    onSurface = Color(0xFF191D16),
    onSurfaceVariant = Color(0xFF43483E),
    outline = Color(0xFF74796D),
    outlineVariant = Color(0xFFC3C8BB),
)

private val AmberDark = darkColorScheme(
    primary = Color(0xFFEDC06C),
    onPrimary = Color(0xFF412D00),
    primaryContainer = Color(0xFF5E4200),
    onPrimaryContainer = Color(0xFFFFDEA7),
    secondary = Color(0xFFDAC4A0),
    onSecondary = Color(0xFF3C2E15),
    secondaryContainer = Color(0xFF54452A),
    onSecondaryContainer = Color(0xFFF7DFBB),
    tertiary = Color(0xFFB3CEA6),
    onTertiary = Color(0xFF203619),
    tertiaryContainer = Color(0xFF354D2E),
    onTertiaryContainer = Color(0xFFCFEBC1),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    surface = Color(0xFF17130B),
    surfaceContainerLowest = Color(0xFF120E07),
    surfaceContainerLow = Color(0xFF201B13),
    surfaceContainer = Color(0xFF241F17),
    surfaceContainerHigh = Color(0xFF2F2921),
    surfaceContainerHighest = Color(0xFF3A342B),
    onSurface = Color(0xFFECE1D4),
    onSurfaceVariant = Color(0xFFD1C5B4),
    outline = Color(0xFF9A8F80),
    outlineVariant = Color(0xFF4E4639),
)

private val AmberLight = lightColorScheme(
    primary = Color(0xFF7A580C),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFFFDEA7),
    onPrimaryContainer = Color(0xFF5E4200),
    secondary = Color(0xFF6D5C3F),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFF7DFBB),
    onSecondaryContainer = Color(0xFF54452A),
    tertiary = Color(0xFF4D6544),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFCFEBC1),
    onTertiaryContainer = Color(0xFF354D2E),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF93000A),
    surface = Color(0xFFFFF8F3),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFFDF2E5),
    surfaceContainer = Color(0xFFF7ECDF),
    surfaceContainerHigh = Color(0xFFF1E7D9),
    surfaceContainerHighest = Color(0xFFECE1D4),
    onSurface = Color(0xFF201B13),
    onSurfaceVariant = Color(0xFF4E4639),
    outline = Color(0xFF807667),
    outlineVariant = Color(0xFFD1C5B4),
)

// Pixelify Sans (SIL OFL) bundled in res/font/ — crisp pixel typography with scanlines strictly behind cards.
val PixelArcadeFont = FontFamily(
    Font(R.font.pixelify_sans_regular, FontWeight.Normal),
    Font(R.font.pixelify_sans_medium, FontWeight.Medium),
    Font(R.font.pixelify_sans_semibold, FontWeight.SemiBold),
    Font(R.font.pixelify_sans_bold, FontWeight.Bold),
    Font(R.font.pixelify_sans_bold, FontWeight.ExtraBold),
)

private val NoFontPadding = PlatformTextStyle(includeFontPadding = false)

private val WordDuelTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 36.sp,
        lineHeight = 40.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 1.sp,
        platformStyle = NoFontPadding,
    ),
    headlineLarge = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 30.sp,
        lineHeight = 34.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 0.3.sp,
        platformStyle = NoFontPadding,
    ),
    headlineMedium = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 26.sp,
        lineHeight = 30.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 0.2.sp,
        platformStyle = NoFontPadding,
    ),
    headlineSmall = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 22.sp,
        lineHeight = 26.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 0.2.sp,
        platformStyle = NoFontPadding,
    ),
    titleLarge = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 20.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 0.2.sp,
        platformStyle = NoFontPadding,
    ),
    titleMedium = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 18.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.SemiBold,
        letterSpacing = 0.3.sp,
        platformStyle = NoFontPadding,
    ),
    titleSmall = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.SemiBold,
        platformStyle = NoFontPadding,
    ),
    bodyLarge = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    bodyMedium = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 14.5.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    bodySmall = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 13.sp,
        lineHeight = 18.sp,
        fontWeight = FontWeight.Normal,
        platformStyle = NoFontPadding,
    ),
    labelLarge = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 14.sp,
        lineHeight = 18.sp,
        fontWeight = FontWeight.Medium,
        letterSpacing = 0.3.sp,
        platformStyle = NoFontPadding,
    ),
    labelMedium = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontWeight = FontWeight.Medium,
        letterSpacing = 0.4.sp,
        platformStyle = NoFontPadding,
    ),
    labelSmall = TextStyle(
        fontFamily = PixelArcadeFont,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        fontWeight = FontWeight.Medium,
        letterSpacing = 0.4.sp,
        platformStyle = NoFontPadding,
    ),
)

@Composable
fun WordDuelTheme(
    darkModeOverride: Boolean?,
    themeSeed: ThemeSeed,
    content: @Composable () -> Unit,
) {
    val isDark = darkModeOverride ?: isSystemInDarkTheme()
    val context = LocalContext.current

    val targetScheme: ColorScheme = when {
        themeSeed == ThemeSeed.DYNAMIC && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            if (isDark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        themeSeed == ThemeSeed.TEAL -> if (isDark) TealDark else TealLight
        themeSeed == ThemeSeed.CRIMSON -> if (isDark) CrimsonDark else CrimsonLight
        themeSeed == ThemeSeed.SAGE -> if (isDark) SageDark else SageLight
        themeSeed == ThemeSeed.AMBER -> if (isDark) AmberDark else AmberLight
        else -> if (isDark) IndigoDark else IndigoLight
    }

    val anim = tween<Color>(durationMillis = 280)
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

/** Retro arcade grid + Material You glow + subtle CRT scanlines & drifting scan beam. */
@Composable
fun WordDuelAmbientBackdrop(content: @Composable () -> Unit) {
    val surface = MaterialTheme.colorScheme.surface
    val primaryGlow = MaterialTheme.colorScheme.primary.copy(alpha = 0.16f)
    val tertiaryGlow = MaterialTheme.colorScheme.tertiary.copy(alpha = 0.14f)
    val scanTint = MaterialTheme.colorScheme.primary.copy(alpha = 0.06f)
    val gridColor = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.055f)
    val scanlineColor = Color.Black.copy(alpha = 0.045f)

    val driftTransition = rememberInfiniteTransition(label = "ambientDrift")
    val drift by driftTransition.animateFloat(
        initialValue = -0.02f,
        targetValue = 0.02f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 8000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "glowDrift",
    )
    val beamProgress by driftTransition.animateFloat(
        initialValue = -0.15f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 8500),
            repeatMode = RepeatMode.Restart,
        ),
        label = "scanBeam",
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(surface),
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val step = 34.dp.toPx()
            var x = 0f
            while (x <= size.width) {
                drawLine(
                    color = gridColor,
                    start = Offset(x, 0f),
                    end = Offset(x, size.height),
                    strokeWidth = 1f,
                )
                x += step
            }
            var y = 0f
            while (y <= size.height) {
                drawLine(
                    color = gridColor,
                    start = Offset(0f, y),
                    end = Offset(size.width, y),
                    strokeWidth = 1f,
                )
                y += step
            }
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(primaryGlow, Color.Transparent),
                    center = Offset(size.width * (0.15f + drift), size.height * (0.10f - drift)),
                    radius = size.maxDimension * 0.58f,
                ),
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(tertiaryGlow, Color.Transparent),
                    center = Offset(size.width * (0.85f - drift), size.height * (0.90f + drift)),
                    radius = size.maxDimension * 0.58f,
                ),
            )
            // Sweeping arcade scan beam
            val beamCenter = size.height * beamProgress
            val beamHalf = 55.dp.toPx()
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Transparent, scanTint, Color.Transparent),
                    startY = beamCenter - beamHalf,
                    endY = beamCenter + beamHalf,
                ),
            )
            // Ultra-subtle CRT scanlines
            val lineStep = 4.dp.toPx()
            var sy = 0f
            while (sy <= size.height) {
                drawLine(
                    color = scanlineColor,
                    start = Offset(0f, sy),
                    end = Offset(size.width, sy),
                    strokeWidth = 1.2f,
                )
                sy += lineStep
            }
        }
        content()
    }
}
