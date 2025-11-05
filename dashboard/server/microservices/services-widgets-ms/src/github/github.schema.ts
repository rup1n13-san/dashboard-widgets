/* eslint-disable */
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({ collection: 'github', timestamps: true, })
export class Github extends Document{
    // differents champs 
    @Prop({ require: true, unique: true, min: 3 })
    name: string;
    @Prop({ require: true,})
    displayName: String;
    @Prop({ require: true})
    type: string;
//   requireAuth   Boolean  //@default(false)
//   authType      String?  // "oauth2", "apiKey", "none"
//   createdAt     DateTime //@default(now())
//   updatedAt     DateTime 

//   widgets       Widget[]
//   connections   ServiceConnection[]
//   widgetInstances WidgetInstance[]
    
}
export const GithubSchema = SchemaFactory.createForClass(Github);
