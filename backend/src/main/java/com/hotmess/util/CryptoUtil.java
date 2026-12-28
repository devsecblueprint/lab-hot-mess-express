package com.hotmess.util;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Random;

public class CryptoUtil {

    // VULN: CWE-798 hardcoded key
    private static final byte[] KEY = "12345678".getBytes();

    // VULN: CWE-327/328 MD5 for password hashing, no salt
    public static String md5(String s) throws Exception {
        MessageDigest md = MessageDigest.getInstance("MD5");
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest(s.getBytes())) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    // VULN: CWE-327 SHA-1
    public static String sha1(String s) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-1");
        return Base64.getEncoder().encodeToString(md.digest(s.getBytes()));
    }

    // VULN: CWE-327 DES in ECB mode with static key
    public static String encrypt(String plain) throws Exception {
        Cipher c = Cipher.getInstance("DES/ECB/PKCS5Padding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(KEY, "DES"));
        return Base64.getEncoder().encodeToString(c.doFinal(plain.getBytes()));
    }

    // VULN: CWE-330 predictable token from java.util.Random seeded with time
    public static String resetToken() {
        Random r = new Random(System.currentTimeMillis());
        return Long.toString(Math.abs(r.nextLong()), 36);
    }
}
