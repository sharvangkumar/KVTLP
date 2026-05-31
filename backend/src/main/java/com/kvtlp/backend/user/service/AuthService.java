package com.kvtlp.backend.user.service;

import com.kvtlp.backend.user.dto.AuthResponse;
import com.kvtlp.backend.user.dto.LoginRequest;
import com.kvtlp.backend.user.dto.RegisterRequest;

public interface AuthService {

    AuthResponse login(LoginRequest loginRequest);

    AuthResponse register(RegisterRequest registerRequest);

}
