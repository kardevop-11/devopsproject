pipeline {
    agent any

    triggers {
        pollSCM('* * * * *')
    }

    environment {
        DOCKER_IMAGE  = "kartik46/react-app"
        DEPLOY_SERVER = "ubuntu@65.2.169.62"
    }

    stages {
        stage('Checkout SCM') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm install --legacy-peer-deps'
            }
        }

        stage('Build App') {
            steps {
                bat 'npm run build'
            }
        }

        stage('Run Tests') {
            steps {
                bat 'npm test'
            }
        }

        stage('Deploy to EC2') {
            steps {
                withCredentials([sshUserPrivateKey(credentialsId: 'ec2-ssh-key', keyFileVariable: 'SSH_KEY')]) {
                    bat '''
                        icacls "%SSH_KEY%" /inheritance:r /grant:r "%USERNAME%:R"
                        ssh -o StrictHostKeyChecking=no -i "%SSH_KEY%" %DEPLOY_SERVER% "sudo docker pull %DOCKER_IMAGE%:latest && (sudo docker stop react-app || true) && (sudo docker rm react-app || true) && sudo docker run -d -p 80:80 --name react-app %DOCKER_IMAGE%:latest"
                    '''
                }
            }
        }
    }
}
