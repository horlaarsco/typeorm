import { Column, Entity, PrimaryGeneratedColumn } from "../../../../../src"

@Entity()
export class Post {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ type: "date" })
    localDate: Date

    @Column({ type: "date", utc: false })
    explicitLocalDate: Date

    @Column({ type: "date", utc: true })
    utcDate: Date
}
