path = 'services/institutional-service/src/main/java/com/placementos/institutional/security/TokenAuthFilter.java'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

old_should = """    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri.startsWith("/actuator/health") ||
               uri.startsWith("/v3/api-docs") ||
               uri.startsWith("/swagger-ui") ||
               uri.equals("/swagger-ui.html") ||
               uri.startsWith("/api/institutional/notifications") ||
               uri.startsWith("/api/auth/") ||
               uri.startsWith("/api/institutional/auth") ||
               uri.startsWith("/api/institutional/feedback") ||
               uri.startsWith("/api/feedback");
    }"""

new_should = """    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        if (uri.equals("/api/auth/me") || uri.equals("/api/institutional/auth/me")) {
            return false;
        }
        return uri.startsWith("/actuator/health") ||
               uri.startsWith("/v3/api-docs") ||
               uri.startsWith("/swagger-ui") ||
               uri.equals("/swagger-ui.html") ||
               uri.startsWith("/api/institutional/notifications") ||
               uri.startsWith("/api/auth/") ||
               uri.startsWith("/api/institutional/auth") ||
               uri.startsWith("/api/institutional/feedback") ||
               uri.startsWith("/api/feedback");
    }"""

text = text.replace(old_should, new_should)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated TokenAuthFilter.java successfully!")

