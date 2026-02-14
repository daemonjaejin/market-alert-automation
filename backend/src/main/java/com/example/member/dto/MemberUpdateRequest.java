package com.example.member.dto;

import lombok.Data;

@Data
public class MemberUpdateRequest {
    private String name;
    private String email;
    private String phone;
    private String gender;
    private Integer age;
    private String department;
    private String role;
}
