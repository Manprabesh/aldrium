import { S3Client } from "@aws-sdk/client-s3";
let s3Client = null;

const aws_config = () => {
    console.log("aws config")
    if (!s3Client) {

        s3Client = new S3Client({
            region: 'ap-south-1',
            credentials: {
                accessKeyId: process.env.ACCESS_KEY,
                secretAccessKey: process.env.SECRET_KEY,
            },
        });
    }

    return s3Client;
}

export default aws_config