package com.example.member.controller;

import com.example.member.dto.MemberDto;
import com.example.member.dto.MemberUpdateRequest;
import com.example.member.entity.Member;
import com.example.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberRepository memberRepository;

    @GetMapping
    public ResponseEntity<List<MemberDto>> getAllMembers() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUserEmail = auth.getName();

        System.out.println("Current user email: " + currentUserEmail);

        Member currentUser = memberRepository.findByEmailAndIsDeleted(currentUserEmail, "N")
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        System.out.println("Current user role: " + currentUser.getRole());

        List<Member> members;

        // 관리자는 모든 회원 조회
        if (currentUser.getRole() == Member.Role.admin) {
            System.out.println("Admin - showing all members");
            members = memberRepository.findAllByIsDeleted("N");
        }
        // 회원은 회원만 조회
        else if (currentUser.getRole() == Member.Role.member) {
            System.out.println("Member - showing only members");
            members = memberRepository.findAllByIsDeleted("N").stream()
                    .filter(m -> m.getRole() == Member.Role.member)
                    .collect(Collectors.toList());
        }
        // 테스터는 테스터만 조회
        else if (currentUser.getRole() == Member.Role.tester) {
            System.out.println("Tester - showing only testers");
            members = memberRepository.findAllByIsDeleted("N").stream()
                    .filter(m -> m.getRole() == Member.Role.tester)
                    .collect(Collectors.toList());
        }
        else {
            members = List.of();
        }

        System.out.println("Total members returned: " + members.size());

        List<MemberDto> memberDtos = members.stream()
                .map(MemberDto::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(memberDtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MemberDto> getMemberById(@PathVariable Long id) {
        Member member = memberRepository.findByIdAndIsDeleted(id, "N")
                .orElseThrow(() -> new RuntimeException("Member not found"));
        return ResponseEntity.ok(MemberDto.from(member));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateMember(@PathVariable Long id, @RequestBody MemberUpdateRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUserEmail = auth.getName();

        Member currentUser = memberRepository.findByEmailAndIsDeleted(currentUserEmail, "N")
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        Member targetMember = memberRepository.findByIdAndIsDeleted(id, "N")
                .orElseThrow(() -> new RuntimeException("Member not found"));

        // 권한 체크: 테스터는 수정 불가
        if (currentUser.getRole() == Member.Role.tester) {
            return ResponseEntity.status(403).body("{\"message\": \"테스터는 수정 권한이 없습니다.\"}");
        }

        // 권한 체크: 일반 회원은 본인만 수정 가능
        if (currentUser.getRole() == Member.Role.member && !currentUser.getId().equals(id)) {
            return ResponseEntity.status(403).body("{\"message\": \"본인의 정보만 수정할 수 있습니다.\"}");
        }

        targetMember.setName(request.getName());
        targetMember.setEmail(request.getEmail());
        targetMember.setPhone(request.getPhone());
        targetMember.setGender(Member.Gender.valueOf(request.getGender()));
        targetMember.setAge(request.getAge());
        targetMember.setDepartment(request.getDepartment());
        targetMember.setRole(Member.Role.valueOf(request.getRole()));

        Member updatedMember = memberRepository.save(targetMember);
        return ResponseEntity.ok(MemberDto.from(updatedMember));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMember(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUserEmail = auth.getName();
        
        Member currentUser = memberRepository.findByEmailAndIsDeleted(currentUserEmail, "N")
                .orElseThrow(() -> new RuntimeException("Current user not found"));
        
        Member targetMember = memberRepository.findByIdAndIsDeleted(id, "N")
                .orElseThrow(() -> new RuntimeException("Member not found"));

        // 권한 체크: 테스터는 삭제 불가
        if (currentUser.getRole() == Member.Role.tester) {
            return ResponseEntity.status(403).body("{\"message\": \"테스터는 삭제 권한이 없습니다.\"}");
        }

        // 권한 체크: 일반 회원은 본인 삭제 불가
        if (currentUser.getRole() == Member.Role.member) {
            return ResponseEntity.status(403).body("{\"message\": \"본인을 삭제할 수 없습니다.\"}");
        }

        // 관리자만 삭제 가능
        if (currentUser.getRole() != Member.Role.admin) {
            return ResponseEntity.status(403).body("{\"message\": \"삭제 권한이 없습니다.\"}");
        }

        // 논리 삭제 (Soft Delete)
        targetMember.setIsDeleted("Y");
        memberRepository.save(targetMember);

        return ResponseEntity.ok().body("{\"message\": \"회원이 삭제되었습니다.\"}");
    }
}
