package com.example.member.repository;

import com.example.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByEmail(String email);

    Optional<Member> findByEmailAndIsDeleted(String email, String isDeleted);

    List<Member> findAllByIsDeleted(String isDeleted);

    Optional<Member> findByIdAndIsDeleted(Long id, String isDeleted);
}
