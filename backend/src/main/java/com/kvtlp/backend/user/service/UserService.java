package com.kvtlp.backend.user.service;

import com.kvtlp.backend.user.dto.UserDTO;

import java.util.List;

public interface UserService {

    UserDTO getUserById(Long id);

    UserDTO getUserByUsername(String username);

    UserDTO getUserByEmail(String email);

    List<UserDTO> getAllUsers();

    void updateUser(Long id, UserDTO userDTO);

    void deleteUser(Long id);

}
