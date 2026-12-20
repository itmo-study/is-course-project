package io.github.itmostudy.dbd.common;

import java.util.Locale;

public enum Side {
    KILLER,
    SURVIVOR;

    public static Side fromString(String value) {
        return valueOf(value.toUpperCase(Locale.ROOT));
    }
}
