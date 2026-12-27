package io.github.itmostudy.dbd.common.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiResponse<T> {
    private final ApiResponseStatus status;
    private final String details;
    private final T data;

    public static ApiResponse<Void> success() {
        return success(null);
    }

    public static <T> ApiResponse<T> success(T data) {
        return success("", data);
    }

    public static <T> ApiResponse<T> success(String details, T data) {
        return new ApiResponse<>(ApiResponseStatus.SUCCESS, details, data);
    }

    public static ApiResponse<Void> error(String details) {
        return new ApiResponse<>(ApiResponseStatus.ERROR, details, null);
    }
}
