# cohort-10-mern-21963-abdullah
Cohort 10 — MERN (NodeJS+ReactJS) assignment for Abdullah Farhan


## Running locally

Requires Node.js 22 and MySQL 8.

```sh
cd server && npm install
cp .env.example .env   # fill in the database credentials and a JWT secret of 32+ characters
npm run migrate && npm run dev
```

```sh
cd client && npm install && npm run dev   # http://localhost:5173
```

## Quality checks

```sh
(cd server && npm run typecheck && npm run coverage)
(cd client && npm run typecheck && npm run coverage)
npm install && npm run lint && npm run format:check
```

With a SonarQube server running, generate both coverage reports and then run:

```sh
sonar-scanner -Dsonar.host.url=http://localhost:9000 -Dsonar.token=<your-token>
```
