FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/hot-mess-express-0.0.1-SNAPSHOT.jar app.jar
# application.properties binds to 127.0.0.1; inside a container it must listen on all
# interfaces. Exposure is limited by publishing the port on loopback only (see docker-compose.yml).
ENV SERVER_ADDRESS=0.0.0.0
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
