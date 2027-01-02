# Keep Socket.IO & Engine.IO classes intact if R8 is enabled later
-keep class io.socket.** { *; }
-dontwarn io.socket.**
