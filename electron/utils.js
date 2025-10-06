const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const xlsx = require("node-xlsx");
const fs = require("fs");
const fsPromises = require("fs").promises;
const os = require("os");
