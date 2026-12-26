pipeline {
    agent any
    tools {
        jdk 'jdk-21'
        nodejs 'node-js'
    }
    environment {
        SCANNER_HOME = tool 'sonar'
    }
    stages {
        stage('cleanWS') {
            steps { cleanWs() }
        }
        stage('Code') {
            steps { git 'https://github.com/G-Sadik/fullstack.git' }
        }
        stage('QAT') {
            steps {
                withSonarQubeEnv('sonar') {
                    sh '$SCANNER_HOME/bin/sonar-scanner -Dsonar.projectName=fullstack -Dsonar.projectKey=fullstack'
                }
            }
        }
        stage('install-and-test') {
            steps {
                dir('api') { sh 'npm ci && npm test' }
                dir('worker') { sh 'npm ci' }
            }
        }
        stage('dp-check') {
            steps {
                dependencyCheck additionalArguments: '--scan ./ --disableYarnAudit --disableNodeAudit', nvdCredentialsId: 'nvd-key', odcInstallation: 'dp-check'
                dependencyCheckPublisher pattern: '**/dependency-check-report.xml'
            }
        }
        stage('trivy-fs') {
            steps { sh 'trivy fs . > trivyfs.txt' }
        }
        stage('image-build') {
            steps { sh 'docker compose build' }
        }
        stage('image-scan') {
            steps {
                sh '''
                    for s in frontend api worker; do
                        trivy image sadik18/shop-$s:v1
                    done
                '''
            }
        }
        stage('image-push') {
            steps {
                script {
                    withDockerRegistry(credentialsId: 'dockerhub') {
                        sh 'docker compose push frontend api worker'
                    }
                }
            }
        }
        stage('deploy-container') {
            steps { sh 'docker compose up -d --remove-orphans' }
        }
    }
}
