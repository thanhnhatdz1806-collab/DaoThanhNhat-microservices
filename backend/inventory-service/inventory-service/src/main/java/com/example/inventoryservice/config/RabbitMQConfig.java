package com.example.inventoryservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.support.converter.JacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String INVENTORY_QUEUE = "inventory.queue";
    public static final String ORDER_CREATED_ROUTING_KEY = "order.created";

    public static final String INVENTORY_DLX = "inventory.dlx";
    public static final String INVENTORY_DLQ = "inventory.dlq";
    public static final String INVENTORY_DEAD_ROUTING_KEY = "inventory.dead";

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE, true, false);
    }

    @Bean
    public Queue inventoryQueue() {
        return QueueBuilder.durable(INVENTORY_QUEUE)
                .withArgument("x-dead-letter-exchange", INVENTORY_DLX)
                .withArgument("x-dead-letter-routing-key", INVENTORY_DEAD_ROUTING_KEY)
                .build();
    }

    @Bean
    public Binding inventoryBinding(Queue inventoryQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(inventoryQueue)
                .to(orderExchange)
                .with(ORDER_CREATED_ROUTING_KEY);
    }

    @Bean
    public DirectExchange inventoryDeadLetterExchange() {
        return new DirectExchange(INVENTORY_DLX, true, false);
    }

    @Bean
    public Queue inventoryDeadLetterQueue() {
        return QueueBuilder.durable(INVENTORY_DLQ).build();
    }

    @Bean
    public Binding inventoryDeadLetterBinding(Queue inventoryDeadLetterQueue,
                                              DirectExchange inventoryDeadLetterExchange) {
        return BindingBuilder.bind(inventoryDeadLetterQueue)
                .to(inventoryDeadLetterExchange)
                .with(INVENTORY_DEAD_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        JacksonJsonMessageConverter converter = new JacksonJsonMessageConverter();
        converter.setTypePrecedence(JacksonJavaTypeMapper.TypePrecedence.INFERRED);
        return converter;
    }
}
