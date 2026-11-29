const path = require("path");
const fs = require("fs");
const os = require("os");
const EventEmitter = require("events");
const zlib = require("zlib");
const { pipeline } = require("stream");

// 1. Write a function that logs the current file path and directory.
function logCurrentPath() {
  console.log({ File: __filename, Dir: __dirname });
}
// logCurrentPath();

// 2. Write a function that takes a file path and returns its file name.
function getFileName(filePath) {
  return path.basename(filePath);
}
// console.log(getFileName("/user/files/report.pdf"));

// 3. Write a function that builds a path from an object
function buildPath(pathObj) {
  return path.format(pathObj);
}
// console.log(buildPath({ dir: "/folder", name: "app", ext: ".js" }));

// 4. Write a function that returns the file extension from a given file path.
function getFileExtension(filePath) {
  return path.extname(filePath);
}
// console.log(getFileExtension("/docs/readme.md"));

// 5. Write a function that parses a given path and returns its name and ext.
function parsePath(filePath) {
  const { name, ext } = path.parse(filePath);
  return { Name: name, Ext: ext };
}
// console.log(parsePath("/home/app/main.js"));

// 6. Write a function that checks whether a given path is absolute.
function isAbsolutePath(filePath) {
  return path.isAbsolute(filePath);
}
// console.log(isAbsolutePath("/home/user/file.txt"));

// 7. Write a function that joins multiple segments
function joinSegments(...segments) {
  return path.join(...segments);
}
// console.log(joinSegments("src", "components", "App.js"));

// 8. Write a function that resolves a relative path to an absolute one.
function resolvePath(relativePath) {
  return path.resolve(relativePath);
}
// console.log(resolvePath("./index.js"));

// 9. Write a function that joins two paths.
function joinTwoPaths(path1, path2) {
  return path.join(path1, path2);
}
// console.log(joinTwoPaths("/folder1", "folder2/file.txt"));

// 10. Write a function that deletes a file asynchronously.
function deleteFileAsync(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.log(err);
      return;
    }
    console.log(`The ${path.basename(filePath)} is deleted.`);
  });
}
// deleteFileAsync("/path/to/file.txt");

// 11. Write a function that creates a folder synchronously.
function createFolderSync(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  return "Success";
}
// console.log(createFolderSync("./newFolder"));

// 12. Create an event emitter that listens for a "start" event and logs a welcome message.
const emitter = new EventEmitter();
emitter.on("start", () => {
  console.log("Welcome event triggered!");
});
// emitter.emit("start");

// 13. Emit a custom "login" event with a username parameter.
emitter.on("login", (username) => {
  console.log(`User logged in: ${username}`);
});
function login(username) {
  emitter.emit("login", username);
}
// login("Ahmed");

// 14. Read a file synchronously and log its contents.
function readFileSyncLog(filePath) {
  const data = fs.readFileSync(filePath, "utf8");
  console.log(`the file content => "${data}"`);
}
// readFileSyncLog("./notes.txt");

// 15. Write asynchronously to a file.
function writeFileAsync(filePath, content) {
  fs.writeFile(filePath, content, (err) => {
    if (err) {
      console.log(err);
    }
  });
}
// writeFileAsync("./async.txt", "Async save");

// 16. Check if a directory exists.
function checkExists(dirPath) {
  return fs.existsSync(dirPath);
}
// console.log(checkExists("./notes.txt"));

// 17. Write a function that returns the OS platform and CPU architecture.
function getSystemInfo() {
  return { Platform: os.platform(), Arch: os.arch() };
}
// console.log(getSystemInfo());

// 18. Use a readable stream to read a file in chunks and log each chunk.
function readInChunks(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: "utf8" });
  stream.on("data", (chunk) => {
    console.log(chunk);
  });
}
// readInChunks("./big.txt");

// 19. Use readable and writable streams to copy content from one file to another.
function copyFileWithStreams(sourcePath, destPath) {
  const readStream = fs.createReadStream(sourcePath);
  const writeStream = fs.createWriteStream(destPath);
  readStream.pipe(writeStream);
  writeStream.on("finish", () => {
    console.log("File copied using streams");
  });
}
// copyFileWithStreams("./source.txt", "./dest.txt");

// 20. Create a pipeline that reads a file, compresses it, and writes it to another file.
function compressFile(sourcePath, destPath) {
  pipeline(
    fs.createReadStream(sourcePath),
    zlib.createGzip(),
    fs.createWriteStream(destPath),
    (err) => {
      if (err) {
        console.log(err);
      }
    }
  );
}
// compressFile("./data.txt", "./data.txt.gz");

// Part 2: Simple CRUD Operations Using HTTP
// Postman collection: https://www.postman.com/altimetry-astronomer-17449094-s-team/workspace/assignment2/collection/41254538-b37f79dd-c39d-44e6-b1ce-59314c2c96bc?action=share&creator=41254538
const http = require("http");

function readUsers() {
  if (!fs.existsSync("./users.json")) {
    fs.writeFileSync("./users.json", "[]");
  }
  const data = fs.readFileSync("./users.json", "utf8");
  return JSON.parse(data);
}

function saveUsers(users) {
  fs.writeFileSync("./users.json", JSON.stringify(users));
}

const server = http.createServer((req, res) => {
  const urlParts = req.url.split("/");
  const id = Number(urlParts[2]);
  res.setHeader("Content-Type", "application/json");

  // 1. Create an API that adds a new user to your users stored in a JSON file (ensure that the email of the new user doesn't exist before). URL: POST /user
  if (req.method == "POST" && req.url == "/user") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const newUser = JSON.parse(body);
      const users = readUsers();
      const emailExist = users.find((user) => user.email == newUser.email);
      if (emailExist) {
        res.statusCode = 409;
        return res.end(JSON.stringify({ message: "Email already exists." }));
      }
      let newId = 1;
      if (users.length > 0) {
        newId = users[users.length - 1].id + 1;
      }
      users.push({
        id: newId,
        name: newUser.name,
        age: newUser.age,
        email: newUser.email,
      });
      saveUsers(users);
      res.statusCode = 201;
      res.end(JSON.stringify({ message: "User added successfully." }));
    });
  }

  // 2. Create an API that updates an existing user's name, age, or email by their ID. URL: PATCH /user/id
  else if (req.method == "PATCH" && urlParts[1] == "user" && id) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const data = JSON.parse(body);
      const users = readUsers();
      const user = users.find((user) => user.id == id);
      if (!user) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "User ID not found." }));
      }
      let updated = [];
      if (data.name) {
        user.name = data.name;
        updated.push("name");
      }
      if (data.age) {
        user.age = data.age;
        updated.push("age");
      }
      if (data.email) {
        user.email = data.email;
        updated.push("email");
      }
      saveUsers(users);
      res.statusCode = 200;
      res.end(
        JSON.stringify({ message: `User ${updated.join(", ")} updated successfully.` })
      );
    });
  }

  // 3. Create an API that deletes a User by ID. URL: DELETE /user/id
  else if (req.method == "DELETE" && urlParts[1] == "user" && id) {
    const users = readUsers();
    const index = users.findIndex((user) => user.id == id);
    if (index == -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User ID not found." }));
    }
    users.splice(index, 1);
    saveUsers(users);
    res.statusCode = 200;
    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  // 4. Create an API that gets all users from the JSON file. URL: GET /user
  else if (req.method == "GET" && req.url == "/user") {
    const users = readUsers();
    res.statusCode = 200;
    res.end(JSON.stringify(users));
  }

  // 5. Create an API that gets User by ID. URL: GET /user/:id
  else if (req.method == "GET" && urlParts[1] == "user" && id) {
    const users = readUsers();
    const user = users.find((user) => user.id == id);
    if (!user) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User not found." }));
    }
    res.statusCode = 200;
    res.end(JSON.stringify(user));
  }

  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "Route not found." }));
  }
});

server.listen(3000, () => {
  console.log("Server is running on port 3000");
});
