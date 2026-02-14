package com.example.member.dto;

import com.example.member.entity.Member;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String gender;
    private Integer age;
    private String department;
    private String role;
    private String isLocked;
    private String isDeleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static MemberDto from(Member member) {
        return MemberDto.builder()
                .id(member.getId())
                .name(member.getName())
                .email(member.getEmail())
                .phone(member.getPhone())
                .gender(member.getGender().name())
                .age(member.getAge())
                .department(member.getDepartment())
                .role(member.getRole().name())
                .isLocked(member.getIsLocked())
                .isDeleted(member.getIsDeleted())
                .createdAt(member.getCreatedAt())
                .updatedAt(member.getUpdatedAt())
                .build();
    }
}
