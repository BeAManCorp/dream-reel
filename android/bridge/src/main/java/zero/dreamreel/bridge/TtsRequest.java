package zero.dreamreel.bridge;

import java.io.UnsupportedEncodingException;
import java.net.URLDecoder;
import java.util.HashMap;
import java.util.Map;

/**
 * Parses the query string of a bridge request such as /tts?text=Hello&lang=en-US&rate=1.0.
 * Pure Java so it can be tested without an Android device.
 */
public final class TtsRequest {
    public static final int MAX_TEXT_CHARS = 2000;

    public final String text;
    public final String lang;
    public final float rate;

    private TtsRequest(String text, String lang, float rate) {
        this.text = text;
        this.lang = lang;
        this.rate = rate;
    }

    /** Throws IllegalArgumentException on a missing or oversized text, or a bad rate. */
    public static TtsRequest fromQuery(String query) {
        Map<String, String> p = parse(query == null ? "" : query);
        String text = p.getOrDefault("text", "").trim();
        if (text.isEmpty()) throw new IllegalArgumentException("text is required");
        if (text.length() > MAX_TEXT_CHARS) throw new IllegalArgumentException("text is too long");
        String lang = p.getOrDefault("lang", "en-US");
        if (!lang.matches("[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?")) throw new IllegalArgumentException("bad lang");
        float rate = 1.0f;
        if (p.containsKey("rate")) {
            try {
                rate = Float.parseFloat(p.get("rate"));
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("bad rate");
            }
            if (!(rate >= 0.5f && rate <= 2.0f)) throw new IllegalArgumentException("rate must be 0.5 to 2.0");
        }
        return new TtsRequest(text, lang, rate);
    }

    static Map<String, String> parse(String query) {
        Map<String, String> out = new HashMap<>();
        for (String pair : query.split("&")) {
            if (pair.isEmpty()) continue;
            int eq = pair.indexOf('=');
            String k = eq < 0 ? pair : pair.substring(0, eq);
            String v = eq < 0 ? "" : pair.substring(eq + 1);
            try {
                out.put(URLDecoder.decode(k, "UTF-8"), URLDecoder.decode(v, "UTF-8"));
            } catch (UnsupportedEncodingException e) {
                throw new IllegalStateException(e);
            }
        }
        return out;
    }
}
