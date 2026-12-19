package io.github.itmostudy.dbd.common.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ApiResponse {
    private final ApiResponseStatus status;
    private final String details;
    private final Object data;

    public static ApiResponse success() {
        return success(null);
    }

    public static ApiResponse success(Object data) {
        return success("", data);
    }

    public static ApiResponse success(String details, Object data) {
        return new ApiResponse(ApiResponseStatus.SUCCESS, details, data);
    }

    public static ApiResponse error(String details) {
        return new ApiResponse(ApiResponseStatus.ERROR, details, null);
    }
}
