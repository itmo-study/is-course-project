package io.github.itmostudy.dbd.common.pagination;

import java.util.List;

public record PageDto<T>(List<T> content, int page, int size, long totalElements, long totalPages) {
    public PageDto(List<T> content, PageRequest request, long totalElements) {
        this(
                content,
                request.page(),
                request.size(),
                totalElements,
                totalElements == 0 ? 0 : 1 + (totalElements - 1) / request.size());
    }
}
