import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordEncoder {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        // 원하는 비밀번호를 여기에 입력
        String password = "password123";
        String encoded = encoder.encode(password);
        
        System.out.println("Password: " + password);
        System.out.println("Encoded: " + encoded);
    }
}
