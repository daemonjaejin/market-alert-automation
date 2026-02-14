FROM eclipse-temurin:21-jdk

WORKDIR /app

COPY build/libs/*.jar /app/app.jar

ENV SPRING_PROFILES_ACTIVE=prod
ENV TZ=Asia/Seoul

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
