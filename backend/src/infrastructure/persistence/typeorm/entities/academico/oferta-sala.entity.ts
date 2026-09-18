import { Column, Entity, ManyToOne, Unique, type Relation } from 'typeorm';
import { AbstractEntity } from '../base-entity';
import { OfertaDisciplinaEntity } from './oferta-disciplina.entity';
import { SalaEntity } from './sala.entity';

@Entity('oferta_sala')
@Unique(['oferta', 'sala'])
export class OfertaSalaEntity extends AbstractEntity {
  @ManyToOne(() => OfertaDisciplinaEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  oferta: Relation<OfertaDisciplinaEntity>;

  @ManyToOne(() => SalaEntity, { nullable: false, onDelete: 'CASCADE' })
  sala: Relation<SalaEntity>;

  @Column({ type: 'smallint' })
  ordem: number;
}
