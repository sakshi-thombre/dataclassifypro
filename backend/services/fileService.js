const File = require('../models/File');

async function createFile(fileData) {
  return await File.create(fileData);
}

async function getUserFiles(userId) {
  return await File.find({ userId }).sort({ createdAt: -1 });
}

module.exports = {
  createFile,
  getUserFiles
};
