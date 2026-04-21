import {
Client,
GatewayIntentBits,
EmbedBuilder,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle,
Events
} from "discord.js";

import fs from "fs";

const config = JSON.parse(fs.readFileSync("./config.json"));

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.MessageContent,
GatewayIntentBits.GuildMembers
]
});

client.once("ready",()=>{
console.log("NAKKHOTRO Nickname Bot Ready")
})

client.on("messageCreate", async message => {

if(message.author.bot) return

if(message.channel.id === config.nicknameChannel){

const nickname = message.content

await message.delete().catch(()=>{})

if(nickname === ".reset"){

await message.member.setNickname(null)

const embed = new EmbedBuilder()
.setColor("#5865F2")
.setTitle("Nickname Reset")
.setDescription("Your nickname has been reset.")

message.author.send({embeds:[embed]}).catch(()=>{})

return
}

if(!/^[A-Za-z]/.test(nickname)){

const embed = new EmbedBuilder()
.setColor("Red")
.setTitle("Nickname Denied")
.setDescription("Number or symbol cannot be first letter")

message.author.send({embeds:[embed]}).catch(()=>{})

return
}

const embed = new EmbedBuilder()
.setColor("#2b2d31")
.setAuthor({
name:"নক্ষত্র || NAKKHOTRO",
iconURL:client.user.displayAvatarURL()
})
.setTitle("🔖 Nickname Request")
.setDescription(`
User: <@${message.author.id}>
Requested Nickname: **${nickname}**
`)
.setFooter({text:`ID: ${message.author.id}`})

const row = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setCustomId(`approve_${message.author.id}_${nickname}`)
.setLabel("Approve")
.setStyle(ButtonStyle.Success),

new ButtonBuilder()
.setCustomId(`deny_${message.author.id}_${nickname}`)
.setLabel("Deny")
.setStyle(ButtonStyle.Danger)
)

const reqChannel = await client.channels.fetch(config.requestChannel)

reqChannel.send({
embeds:[embed],
components:[row]
})

}

})

client.on(Events.InteractionCreate, async interaction => {

if(!interaction.isButton()) return

if(!interaction.member.roles.cache.has(config.staffRole))
return interaction.reply({content:"Staff only",ephemeral:true})

const args = interaction.customId.split("_")

const action = args[0]
const userId = args[1]
const nickname = args.slice(2).join("_")

const member = await interaction.guild.members.fetch(userId).catch(()=>null)

if(!member) return

if(action === "approve"){

await member.setNickname(nickname).catch(()=>{})

const log = new EmbedBuilder()
.setColor("Green")
.setAuthor({
name:"নক্ষত্র || NAKKHOTRO",
iconURL:client.user.displayAvatarURL()
})
.setTitle("🔖 Nickname Change Request")
.setDescription(`Your nickname change request has been approved <@${interaction.user.id}>`)
.setFooter({text:`${member.user.username} | ${new Date().toLocaleString()}`})

const row = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setLabel("Approved")
.setStyle(ButtonStyle.Success)
.setDisabled(true)
)

interaction.update({components:[row]})

const logChannel = await client.channels.fetch(config.logChannel)

logChannel.send({
embeds:[log],
components:[row]
})

member.send({
embeds:[
new EmbedBuilder()
.setColor("Green")
.setTitle("Nickname Request Approved")
.setDescription(`New Nickname: **${nickname}**`)
]
}).catch(()=>{})

}

if(action === "deny"){

const log = new EmbedBuilder()
.setColor("Red")
.setAuthor({
name:"নক্ষত্র || NAKKHOTRO",
iconURL:client.user.displayAvatarURL()
})
.setTitle("🔖 Nickname Change Request")
.setDescription(`Your nickname change request has been denied <@${interaction.user.id}>`)
.addFields({
name:"Reason",
value:"Nickname rule violation"
})
.setFooter({text:`${member.user.username} | ${new Date().toLocaleString()}`})

const row = new ActionRowBuilder()
.addComponents(
new ButtonBuilder()
.setLabel("Denied")
.setStyle(ButtonStyle.Danger)
.setDisabled(true)
)

interaction.update({components:[row]})

const logChannel = await client.channels.fetch(config.logChannel)

logChannel.send({
embeds:[log],
components:[row]
})

member.send({
embeds:[
new EmbedBuilder()
.setColor("Red")
.setTitle("Nickname Request Denied")
.setDescription("Your nickname request was denied.")
]
}).catch(()=>{})

}

})

client.login(config.token)