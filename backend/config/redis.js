const { createClient } = require("redis");
require("dotenv").config();

const redisClient = createClient({
    url: process.env.REDIS_URL
});

// Redis 연결 오류 확인
redisClient.on("error", (err) => {
    console.error("Redis 오류:", err);
});

const connectRedis = async () => {
    await redisClient.connect();
    console.log("Redis 연결 성공!");
};

module.exports = {redisClient, connectRedis};