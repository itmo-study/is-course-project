FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml ./
COPY src ./src
RUN mvn -B -ntp -DskipTests package

FROM quay.io/wildfly/wildfly:35.0.1.Final-jdk17
COPY --from=build /root/.m2/repository/org/postgresql/postgresql/*/postgresql-*.jar /tmp/postgresql.jar
COPY wildfly.cli /tmp/wildfly.cli
RUN $JBOSS_HOME/bin/jboss-cli.sh --file=/tmp/wildfly.cli
COPY --from=build --chown=jboss:root /app/target/*.war ${JBOSS_HOME}/standalone/deployments/app.war
