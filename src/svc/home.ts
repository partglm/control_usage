import { Router, type Express } from 'express'
import { DataService, ListDevices, Service, ServiceConfig } from './types.js';
import config from '../config.js';
import indexSvc from './index.js';
import Devices from './devices.js';

export default class Home implements Service {
    app: Express
    enabled: boolean;
    name: string;
    api: Router
    config: ServiceConfig
    status: number
    constructor(app: Express) {
        this.app = app
        this.api = Router()

        this.config = config.services.home
        this.enabled = this.config.enabled
        this.name = this.config.name

        this.status = this.load()
    }

    load (): number {
        this.api.get('/', (req,res) => {
            res.sendFile(config.dirname + "/src/public/home" + "/home.html")
        })
        this.api.get('/style.css', (req,res) => {
            res.sendFile(config.dirname + "/src/public/home" + "/home.css")
        })
        
        this.api.get('/uuid/device.css', (req,res) => {
            res.sendFile(config.dirname + "/src/public/home" + "/device.css")
        })
        this.api.post('/uuid/:uuid/data', async (req,res) => {
            const data: DataService[] = await this.refresh()

            const devices = Devices.devices.find(device => device.uuid == req.params.uuid)

            if (devices == undefined) res.status(404)
            res.json({status: devices?.status, name: devices?.name, uuid: devices?.uuid, graph: data}) //,graph: json pour info (a recup dans devices)
        })
        this.api.get('/uuid/:uuid', (req,res) => {
            res.sendFile(config.dirname + "/src/public/home" + "/device.html")
        })

        this.api.post('/devices', (req,res) => {
            const data: ListDevices = Devices.devices

            res.json({data: data})
        })

        this.app.use('/', this.api)
        
        return 200
    }

    async refresh (): Promise<DataService[]> {
        const dataUsage = await indexSvc.Usage.refresHandler()

        const data: DataService[] = [
            dataUsage,
        
        ]

        return data
    }
}
