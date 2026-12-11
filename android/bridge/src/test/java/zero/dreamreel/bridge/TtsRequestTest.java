package zero.dreamreel.bridge;

// Run with: javac -d /tmp/x android/bridge/src/main/java/zero/dreamreel/bridge/TtsRequest.java android/bridge/src/test/java/zero/dreamreel/bridge/TtsRequestTest.java && java -cp /tmp/x zero.dreamreel.bridge.TtsRequestTest
public final class TtsRequestTest {
    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
        System.out.println("ok - " + what);
    }

    static void rejects(String query, String what) {
        try {
            TtsRequest.fromQuery(query);
            throw new AssertionError("should reject: " + what);
        } catch (IllegalArgumentException expected) {
            System.out.println("ok - rejects " + what);
        }
    }

    public static void main(String[] args) {
        TtsRequest r = TtsRequest.fromQuery("text=Hello+there%2C+world&lang=en-GB&rate=1.5");
        check(r.text.equals("Hello there, world"), "decodes text");
        check(r.lang.equals("en-GB"), "keeps lang");
        check(r.rate == 1.5f, "reads rate");

        TtsRequest d = TtsRequest.fromQuery("text=hi");
        check(d.lang.equals("en-US") && d.rate == 1.0f, "defaults lang and rate");

        rejects(null, "missing query");
        rejects("text=%20%20", "blank text");
        rejects("text=" + "a".repeat(2001), "text over 2000 chars");
        rejects("text=hi&lang=../../etc", "bad lang");
        rejects("text=hi&rate=9", "rate too high");
        rejects("text=hi&rate=fast", "non-numeric rate");
        System.out.println("all tests passed");
    }
}
