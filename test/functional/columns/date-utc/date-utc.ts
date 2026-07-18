import { expect } from "chai"
import "reflect-metadata"
import { DataSource } from "../../../../src"
import { Post } from "./entity/Post"

class DateWithDifferentLocalComponents extends Date {
    getFullYear(): number {
        return 1999
    }

    getMonth(): number {
        return 11
    }

    getDate(): number {
        return 31
    }
}

describe("columns > date UTC option", () => {
    let connection: DataSource

    before(async () => {
        connection = await new DataSource({
            type: "sqljs",
            entities: [Post],
            synchronize: true,
        }).initialize()
    })
    beforeEach(() => connection.synchronize(true))
    after(() => connection.destroy())

    it("propagates the UTC option to column metadata", () => {
        const metadata = connection.getMetadata(Post)

        expect(metadata.findColumnWithPropertyName("localDate")!.utc).to.equal(
            false,
        )
        expect(
            metadata.findColumnWithPropertyName("explicitLocalDate")!.utc,
        ).to.equal(false)
        expect(metadata.findColumnWithPropertyName("utcDate")!.utc).to.equal(
            true,
        )
    })

    it("uses UTC components only when enabled", async () => {
        const date = new DateWithDifferentLocalComponents(
            "2024-01-02T03:04:05.000Z",
        )
        const repository = connection.getRepository(Post)

        const saved = await repository.save({
            localDate: date,
            explicitLocalDate: date,
            utcDate: date,
        })
        const loaded = await repository.findOneByOrFail({ id: saved.id })

        expect(loaded.localDate).to.equal("1999-12-31")
        expect(loaded.explicitLocalDate).to.equal("1999-12-31")
        expect(loaded.utcDate).to.equal("2024-01-02")
    })
})
