package io.github.itmostudy.dbd.common.pagination;

import io.github.itmostudy.dbd.common.exception.InvalidInputException;

public record PageRequest(int page, int size) {
    public PageRequest {
        if ((long) page * size > Integer.MAX_VALUE) {
            throw new InvalidInputException("Page offset is too large");
        }
    }

    public int offset() {
        return page * size;
    }
}
