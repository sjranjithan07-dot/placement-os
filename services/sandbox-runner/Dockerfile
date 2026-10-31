FROM docker:27-cli

RUN apk add --no-cache python3
WORKDIR /runner
COPY runner.py ./runner.py
EXPOSE 8090
USER root
CMD ["python3", "runner.py"]
